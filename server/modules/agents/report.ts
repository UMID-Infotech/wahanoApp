import type { RequestHandler } from "express";
import User from "../users/User.js";
import Service from "../services/Service.js";
import { Rules } from "../operations/models.js";
import { commonTarget, safar } from "../rules/rules.js";
import { Payment, Commission } from "../finance/models.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import { partnerSales, getMonthKey } from "./agentCommission.js";
import { isObjectIdOrHexString } from "mongoose";
export const partnerReport: RequestHandler = async (req, res) => {
  const id = req.query["partner"];
  if (id !== undefined && !isObjectIdOrHexString(id)) {
    res.status(400).json({ message: "Invalid partner." });
    return;
  }
  const partners = await User.find({
    ...(id ? { _id: String(id) } : {}),
    role: { $in: ["on_role_agent", "off_role_agent"] },
    registration: { $nin: ["pending", "rejected"] },
  })
    .select("role")
    .lean();
  const ids = partners.map((p) => p._id),
    now = new Date();
  const [sales, requests, services, rates, other, versions] = await Promise.all(
    [
      partnerSales(partners, { includeVerifiedZero: true }),
      Withdrawal.find({ agent: { $in: ids } })
        .select("-account -paymentKey")
        .lean(),
      Service.find().select("name code").lean(),
      commonTarget(now),
      Payment.find({
        partner: { $in: ids },
        application: null,
        status: "successful",
        verifiedAt: { $type: "date" },
        paymentId: { $type: "string", $ne: "" },
        amountPaise: { $gt: 0 },
        source: { $in: ["agent", "franchise"] },
      })
        .populate("driver", "name")
        .lean(),
      Rules.find().select("version").lean(),
    ],
  );
  const bySale = new Map(requests.map((r) => [String(r.application), r]));
  const byRule = new Map(versions.map((r) => [String(r._id), r.version]));
  const byService = new Map(services.map((r) => [String(r._id), r.code]));
  const entries = await Commission.find({
    payment: { $in: other.map((p) => p._id) },
  }).lean();
  const byPayment = new Map(
    entries.map((c) => [String(c.payment) + String(c.partner), c]),
  );
  const rows = sales.map((s) => {
    const partner = String(s.coupon!.agent),
      w = bySale.get(String(s._id));
    return {
      partner,
      service: safar,
      number: s.applicationNumber,
      plan: s.plan.name,
      driver: s.driver.name,
      date: s.payment!.paidAt,
      amount: s.totalAmount,
      commission: s.commission.amount,
      eligible:
        s.commissionVersion != null && s.commissionRole === "off_role_agent",
      ordinal:
        s.commissionVersion == null && s.commission.amount === 0
          ? 0
          : s.commission.saleNumberInMonth,
      version: s.commissionVersion,
      status:
        w?.status ??
        (s.settled
          ? "paid"
          : s.commission.amount == null
            ? "unresolved"
            : s.commission.amount === 0
              ? "zero"
              : "available"),
      requestedAt: w?.requestedAt,
      approvedAt: w?.approvedAt,
      processedAt: w?.paidAt ?? w?.processedAt,
      reason: w?.reason,
      reference: w?.transactionId,
      previous: w?.previous,
    };
  });
  const additional = other.flatMap((p) => {
    const service = byService.get(String(p.service)),
      entry = byPayment.get(String(p._id) + String(p.partner));
    if (!service || service === safar || (!entry && p.commissionPaise > 0))
      return [];
    return [
      {
        partner: String(p.partner),
        service,
        number: p.orderId,
        plan: services.find((s) => s.code === service)?.name,
        driver: (p.driver as unknown as { name?: string })?.name,
        date: p.verifiedAt,
        amount: p.amountPaise / 100,
        commission: (entry?.amountPaise ?? 0) / 100,
        eligible: !!entry && p.source === "franchise",
        ordinal:
          entry?.saleNumber ?? entry?.reviewOrdinal ?? entry?.ordinal ?? 0,
        version: byRule.get(String(entry?.rules)),
        status:
          entry?.status === "paid"
            ? "paid"
            : entry?.amountPaise
              ? "earned"
              : "zero",
      },
    ];
  });
  res.set("Cache-Control", "no-store").json({
    rows: [...rows, ...additional].sort(
      (a, b) => Number(b.date) - Number(a.date),
    ),
    services,
    month: getMonthKey(now),
    rates: rates ? { target: rates } : null,
  });
};
