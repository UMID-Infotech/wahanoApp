import { resolveCosts, metrics } from "./costs.js";
import { isObjectIdOrHexString } from "mongoose";
import express from "express";
import { partnerSales } from "../agents/agentCommission.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import {
  Payment,
  Commission,
  Ledger,
  Batch,
  Request as Bill,
} from "../finance/models.js";
import { Checkout } from "../finance/wallet.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { Subscription } from "../reviews/models.js";
import User from "../users/User.js";
import Service from "../services/Service.js";

const paise = (n: number = 0) => Math.round(n * 100);
const statuses = [
  "successful",
  "pending",
  "failed",
  "cancelled",
  "unverified",
  "free",
];
const sources = ["direct", "agent", "franchise", "unassigned"];
const services = ["SAFAR_SURAKSHA", "REVIEW_RATING"];
export type Row = {
  partnerId?: string;
  commissionBlock?: string;
  commissionIssue?: string;
  custom?: boolean;
  marginRate?: number;
  id: string;
  created: Date;
  driver?: string | null;
  name?: string | null;
  phone?: string | null;
  source: string;
  partner?: string | null;
  service: string;
  plan?: string | null;
  coupon?: string | null;
  orderId?: string | null;
  paymentId?: string | null;
  verified?: Date | null;
  status: string;
  reason?: string | null;
  price: number;
  discount: number;
  tax: number;
  wallet: number;
  amount: number;
  commission?: number | null;
  cost?: number;
  costKey?: string;
  planKey?: string;
  costSource?: string;
  paidOut?: boolean;
  request?: string;
  observed?: Date | null;
  evidence?: string;
};
const key = (value: unknown) => (value ? String(value) : undefined);
export async function report() {
  const [ledger, apps, tickets, products] = await Promise.all([
    Payment.find().lean(),
    Application.find({ freeKey: { $not: /^combo:/ } })
      .select(
        "createdAt user driver.name driver.phone plan.name plan.planId plan.priceAmount plan.purchaseCostPaise payment.orderId payment.paymentId payment.amount payment.paidAt walletCheckout status totalAmount subtotalAmount gstPercent gstAmount walletDiscountPaise coupon commissionRole",
      )
      .lean(),
    Checkout.find({ state: { $ne: "complete" }, total: { $gt: 0 } })
      .select(
        "createdAt outcomeAt driver plan.name coupon orderId failedPaymentId partnerRole total gst discount outcome state expires",
      )
      .lean(),
    Service.find().select("code").lean(),
  ]);
  const ids = new Set<string>();
  for (const person of [
    ...ledger.flatMap((p) => [p.driver, p.partner]),
    ...apps.flatMap((a) => [a.user, a.coupon?.agent]),
    ...tickets.flatMap((t) => [t.driver, t.coupon?.agent]),
  ])
    if (person) ids.add(String(person));
  const [people, subs] = await Promise.all([
    User.find({ _id: { $in: [...ids] } })
      .select("name phone role")
      .lean(),
    Subscription.find({
      _id: {
        $in: ledger.flatMap((p) => (p.subscription ? [p.subscription] : [])),
      },
    })
      .select(
        "terms.name terms.costPaise terms.gstPercent plan couponCode expires",
      )
      .lean(),
  ]);
  const [sales, payouts, commissions, bills] = await Promise.all([
    partnerSales(
      people.filter(
        (u) => u.role === "on_role_agent" || u.role === "off_role_agent",
      ),
      { includeVerifiedZero: true },
    ),
    Withdrawal.find({ status: { $in: ["pending", "approved", "paid"] } })
      .select("application status")
      .lean(),
    Commission.find().select("payment status amountPaise").lean(),
    Bill.find().select("purpose costPaise marginRate +comboCoupon").lean(),
  ]);
  const paidOut = new Set(
    payouts
      .filter((w) => w.status === "paid")
      .map((w) => String(w.application)),
  );
  const bySale = new Map(sales.map((a) => [String(a._id), a]));
  const locked = new Set(payouts.map((w) => String(w.application)));
  const byPayment = new Map(commissions.map((c) => [String(c.payment), c]));
  const requests = new Map(bills.map((b) => [String(b._id), b]));
  const users = new Map(people.map((u) => [String(u._id), u]));
  const product = new Map(products.map((s) => [String(s._id), s.code]));
  const subscriptions = new Map(subs.map((s) => [String(s._id), s]));
  const applications = new Map(apps.map((a) => [String(a._id), a]));
  const byOrder = new Map(
    apps.flatMap((a) =>
      a.payment?.orderId ? [[a.payment.orderId, a] as const] : [],
    ),
  );
  const usedApps = new Set<string>(),
    usedTickets = new Set<string>();
  const rows: Row[] = [];
  function customer(driver: unknown, partner: unknown, role?: string | null) {
    const user = users.get(String(driver)),
      agent = users.get(String(partner));
    const kind = role ?? agent?.role;
    return {
      driver: key(driver),
      name: user?.name,
      phone: user?.phone,
      partner: agent?.name,
      partnerId: key(partner),
      source: !partner
        ? "direct"
        : kind === "on_role_agent"
          ? "agent"
          : kind === "off_role_agent"
            ? "franchise"
            : "unassigned",
    };
  }
  // Prefer the ledger. Link Safar snapshots and open checkouts before filtering.
  for (const p of ledger) {
    const a = applications.get(String(p.application)) ?? byOrder.get(p.orderId);
    const sub = subscriptions.get(String(p.subscription));
    if (a) usedApps.add(String(a._id));
    usedTickets.add(String(p._id));
    const paid =
      p.status === "successful" &&
      p.paymentId &&
      p.verifiedAt &&
      p.amountPaise > 0;
    const bill = p.request ? requests.get(String(p.request)) : undefined;
    const mismatch =
      a &&
      (paise(a.totalAmount) !== p.amountPaise ||
        (a.payment?.orderId && a.payment.orderId !== p.orderId) ||
        (a.payment?.amount != null &&
          paise(a.payment.amount) !== p.amountPaise) ||
        (a.payment?.paymentId && a.payment.paymentId !== p.paymentId) ||
        (a.user && String(a.user) !== String(p.driver)));
    const invalid =
      mismatch ||
      (p.status === "successful" && !paid) ||
      (p.status === "free" && p.amountPaise !== 0) ||
      (p.status === "pending" && sub?.expires && sub.expires <= new Date());
    rows.push({
      ...customer(p.driver, p.partner),
      name: users.get(String(p.driver))?.name ?? a?.driver.name,
      phone: users.get(String(p.driver))?.phone ?? a?.driver.phone,
      id: "p-" + p._id,
      created: p.createdAt,
      source: p.source,
      service:
        product.get(String(p.service)) ??
        (p.subscription ? "REVIEW_RATING" : a ? "SAFAR_SURAKSHA" : "UNKNOWN"),
      plan: a?.plan.name ?? sub?.terms?.name,
      coupon: a?.coupon?.code ?? sub?.couponCode ?? bill?.comboCoupon?.code,
      orderId: p.orderId,
      paymentId: p.paymentId,
      verified: paid && !invalid ? p.verifiedAt : undefined,
      status: invalid ? "unverified" : p.status,
      reason: invalid ? "Check payment evidence or checkout expiry" : undefined,
      price: p.pricePaise,
      discount: p.discountPaise,
      tax: p.taxPaise,
      wallet: p.walletPaise,
      amount: p.amountPaise,
      commission:
        byPayment.get(String(p._id))?.amountPaise ??
        p.commissionPaise ??
        (paid && p.partner
          ? a && bySale.get(String(a._id))?.commission.amount != null
            ? paise(bySale.get(String(a._id))!.commission.amount!)
            : null
          : undefined),
      marginRate: p.request
        ? (bill?.marginRate ?? undefined)
        : (a?.gstPercent ?? sub?.terms?.gstPercent ?? undefined),
      cost: p.request
        ? (bill?.costPaise ?? undefined)
        : (p.costPaise ?? a?.plan.purchaseCostPaise ?? sub?.terms?.costPaise),
      costKey: a ? "a-" + a._id : undefined,
      planKey: key(a?.plan.planId ?? sub?.plan),
      custom: !!p.request,
      request: bill?.purpose,
      paidOut:
        byPayment.get(String(p._id))?.status === "paid" ||
        paidOut.has(String(p.application)),
      observed: p.verifiedAt ?? p.updatedAt,
    });
  }
  for (const a of apps) {
    if (a.walletCheckout) usedTickets.add(String(a.walletCheckout));
    if (usedApps.has(String(a._id))) continue;
    const payment = a.payment;
    const earned = bySale.get(String(a._id))?.commission.amount;
    const paid =
      payment?.paymentId &&
      payment.paidAt &&
      payment.amount === a.totalAmount &&
      a.totalAmount > 0;
    const status = paid
      ? "successful"
      : a.status === "confirmed" && a.totalAmount === 0
        ? "free"
        : payment?.paymentId
          ? "unverified"
          : a.status === "cancelled"
            ? "cancelled"
            : a.status === "pending"
              ? "pending"
              : "unverified";
    rows.push({
      ...customer(a.user, a.coupon?.agent, a.commissionRole),
      id: "a-" + a._id,
      created: a.createdAt,
      name: a.driver.name,
      phone: a.driver.phone,
      service: "SAFAR_SURAKSHA",
      plan: a.plan.name,
      coupon: a.coupon?.code,
      orderId: payment?.orderId,
      paymentId: payment?.paymentId,
      verified: paid ? payment?.paidAt : undefined,
      status,
      price: paise(
        a.subtotalAmount ??
          a.plan.priceAmount ??
          a.totalAmount -
            (a.gstAmount ?? 0) +
            (a.coupon?.discountAmount ?? 0) +
            (a.walletDiscountPaise ?? 0) / 100,
      ),
      discount: paise(a.coupon?.discountAmount),
      tax: paise(a.gstAmount),
      wallet: a.walletDiscountPaise ?? 0,
      amount: paise(a.totalAmount),
      commission:
        paid && a.coupon?.agent && earned == null
          ? null
          : paise(earned ?? undefined),
      marginRate: a.gstPercent,
      cost: a.plan.purchaseCostPaise,
      planKey: key(a.plan.planId),
      paidOut: paidOut.has(String(a._id)) || bySale.get(String(a._id))?.settled,
    });
  }
  const orders = new Set(rows.map((r) => r.orderId).filter(Boolean));
  for (const t of tickets) {
    if (usedTickets.has(String(t._id)) || (t.orderId && orders.has(t.orderId)))
      continue;
    const status =
      t.outcome === "dismissed"
        ? "cancelled"
        : t.outcome === "failed"
          ? "failed"
          : t.outcome ||
              t.state !== "open" ||
              (t.expires && t.expires <= new Date())
            ? "unverified"
            : "pending";
    const discount = paise(t.coupon?.discountAmount);
    rows.push({
      ...customer(t.driver, t.coupon?.agent, t.partnerRole),
      id: "t-" + t._id,
      created: t.createdAt,
      observed: t.outcomeAt,
      service: "SAFAR_SURAKSHA",
      plan: t.plan?.name?.en,
      coupon: t.coupon?.code,
      orderId: t.orderId,
      paymentId: t.failedPaymentId,
      status,
      reason:
        t.outcome === "dismissed"
          ? "Checkout closed"
          : t.outcome === "failed"
            ? "Gateway confirmed failure"
            : t.outcome === "order_error"
              ? "Order creation error"
              : undefined,
      price: paise(t.total) - paise(t.gst) + discount + t.discount,
      discount,
      tax: paise(t.gst),
      wallet: t.discount,
      amount: paise(t.total),
    });
  }
  for (const r of rows) {
    r.evidence =
      r.status === "successful"
        ? "Verified amount and payment ID"
        : r.status === "free"
          ? "No gateway charge"
          : r.status === "failed"
            ? "Failure recorded"
            : r.status === "cancelled"
              ? "Closed or cancelled"
              : r.status === "pending"
                ? "Waiting for confirmation"
                : "Missing or inconsistent confirmation";
    if (!r.reason && r.status === "unverified")
      r.reason = "No conclusive payment result";
  }
  // A repeated gateway ID must never inflate collections.
  const seen = new Set<string>();
  const uniqueRows = rows
    .filter((r) => {
      if (r.status !== "successful" || !r.paymentId) return true;
      if (seen.has(r.paymentId)) return false;
      seen.add(r.paymentId);
      return true;
    })
    .sort((a, b) => +b.created - +a.created || a.id.localeCompare(b.id));
  for (const row of uniqueRows) {
    if (["successful", "free"].includes(row.status))
      row.costSource = row.cost == null ? "Missing" : "Original record";
  }
  for (const row of uniqueRows) {
    if (row.status !== "successful" || row.commission !== null) continue;
    const id = (row.costKey ?? row.id).slice(2);
    const sale = bySale.get(id);
    row.commissionIssue = !sale
      ? "Missing verified referral evidence"
      : !sale.commissionRole
        ? "Partner role at sale was not recorded"
        : !sale.commissionOrdinal
          ? "Monthly sale position was not recorded"
          : "No matching historical commission amount or rule";
    if (row.paidOut || locked.has(id))
      row.commissionBlock = "Withdrawal already recorded or in progress.";
    else if (
      !sale ||
      !row.partnerId ||
      !["agent", "franchise"].includes(row.source) ||
      String(sale.coupon?.agent) !== row.partnerId ||
      !row.paymentId ||
      !row.orderId ||
      sale.payment?.orderId !== row.orderId ||
      sale.payment?.paymentId !== row.paymentId ||
      paise(sale.totalAmount) !== row.amount ||
      (row.id.startsWith("p-") && "p-" + sale.receipt?._id !== row.id)
    )
      row.commissionBlock =
        "Verify payment and partner attribution before correction.";
  }
  await resolveCosts(uniqueRows);
  return uniqueRows;
}
function financialRow(r: Row, showProfit: boolean) {
  if (!showProfit) {
    const { cost, costSource, marginRate, ...publicRow } = r;
    return publicRow;
  }
  const { estimatedTax, gross, afterCommission } = metrics([r], true);
  return { ...r, estimatedTax, gross, afterCommission };
}
function profitAllowed(req: express.Request) {
  return (
    req.user!.role === "admin" ||
    req.user!.reviewPermissions?.includes("profit") === true
  );
}
export const payments = express.Router();
payments.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
function validDay(s: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().startsWith(s)
  );
}
payments.post("/:orderId/verify", async (req, res) => {
  if (req.user?.role !== "admin") {
    res.sendStatus(403);
    return;
  }
  const { checkOrder } = await import("../finance/recovery.js");
  await checkOrder(req, res);
});
payments.get("/balances", async (req, res) => {
  const service = req.query.serviceId;
  const product =
    service && isObjectIdOrHexString(service)
      ? await Service.findById(service).select("code")
      : null;
  if (service && !product) {
    res.status(400).json({ message: "Unknown service." });
    return;
  }
  const scope = product
    ? {
        payment: {
          $in: await Payment.distinct("_id", { service: product._id }),
        },
      }
    : {};
  const [coins, balances, withdrawals] = await Promise.all([
    Ledger.aggregate([
      { $match: scope },
      { $group: { _id: "$kind", coins: { $sum: "$coins" } } },
    ]),
    Batch.aggregate([
      {
        $match: {
          ...scope,
          $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
        },
      },
      {
        $group: {
          _id: null,
          outstanding: { $sum: "$remaining" },
          locked: {
            $sum: {
              $cond: [{ $gt: ["$unlockAt", new Date()] }, "$remaining", 0],
            },
          },
        },
      },
    ]),
    Withdrawal.aggregate([
      {
        $match: product
          ? {
              application: {
                $in:
                  product.code === "SAFAR_SURAKSHA"
                    ? await Application.distinct("_id")
                    : [],
              },
            }
          : {},
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          amount: { $sum: { $round: [{ $multiply: ["$amount", 100] }, 0] } },
        },
      },
    ]),
  ]);
  res.json({
    issued: coins.find((c) => c._id === "credit")?.coins ?? 0,
    redeemed: coins.find((c) => c._id === "redeem")?.coins ?? 0,
    outstanding: balances[0]?.outstanding ?? 0,
    locked: balances[0]?.locked ?? 0,
    withdrawals,
  });
});
payments.get(
  ["/", "/summary", "/export", "/customer/:driverId"],
  async (req, res) => {
    const {
      from = "",
      to = "",
      q = "",
      source = "",
      service = "",
      status = "",
      page = "1",
    } = req.query;
    const driver = req.params.driverId ?? req.query.driver;
    if (
      typeof from !== "string" ||
      typeof to !== "string" ||
      typeof q !== "string" ||
      q.length > 100 ||
      typeof page !== "string" ||
      !/^[1-9]\d{0,6}$/.test(page) ||
      (from && !validDay(from)) ||
      (to && !validDay(to)) ||
      (from && to && from > to) ||
      (typeof driver !== "undefined" && typeof driver !== "string") ||
      (driver && !/^[a-f\d]{24}$/i.test(driver)) ||
      ![...sources, ""].includes(String(source)) ||
      (service !== "" &&
        (!/^[A-Z][A-Z0-9_]{1,59}$/.test(String(service)) ||
          (!services.includes(String(service)) &&
            service !== "UNKNOWN" &&
            !(await Service.exists({ code: String(service) }))))) ||
      ![...statuses, ""].includes(String(status)) ||
      [source, status, service].some((x) => typeof x !== "string")
    ) {
      res.status(400).json({ message: "Check dates and payment filters." });
      return;
    }
    const start = from ? Date.parse(from + "T00:00:00+05:30") : -Infinity,
      end = to ? Date.parse(to + "T00:00:00+05:30") + 86400000 : Infinity;
    const query = q.trim().toLowerCase();
    const rows = (await report()).filter(
      (r) =>
        (!driver || driver === r.driver) &&
        +(r.verified ?? r.created) >= start &&
        +(r.verified ?? r.created) < end &&
        (!source || r.source === source) &&
        (!service || r.service === service) &&
        (!status || r.status === status) &&
        (!query ||
          [r.name, r.phone, r.orderId, r.paymentId, r.partner].some((s) =>
            s?.toLowerCase().includes(query),
          )),
    );
    const counts = Object.fromEntries(
      statuses.map((s) => [s, rows.filter((r) => r.status === s).length]),
    );
    const showProfit = profitAllowed(req);
    const summary = metrics(rows, showProfit);
    const collected = summary.collection;
    const totals = { ...summary, missingCost: summary.missing };
    const offset = (Number(page) - 1) * 25;
    res.json({
      counts,
      totals,
      collected,
      total: rows.length,
      ...(req.path === "/summary"
        ? {}
        : {
            rows: (req.path === "/export"
              ? rows
              : rows.slice(offset, offset + 25)
            ).map((r) => financialRow(r, showProfit)),
          }),
    });
  },
);
payments.get("/:id", async (req, res) => {
  const row = /^[pat]-[a-f\d]{24}$/.test(req.params.id)
    ? (await report()).find(
        (r) => r.id === req.params.id || r.costKey === req.params.id,
      )
    : undefined;
  if (!row) {
    res.status(404).json({ message: "Payment not found." });
    return;
  }
  res.json(financialRow(row, profitAllowed(req)));
});
