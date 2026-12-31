import { validRate, realisedMargin } from "#wahano-pricing";
import { Schema, model } from "mongoose";
import type { Request, Response } from "express";
import type { Row } from "./payments.js";

// One immutable document per approval. The unique multikey index rejects the
// entire batch if another admin filled any of its gaps, even on standalone Mongo.
const schema = new Schema({
  actor: { type: Schema.Types.ObjectId, required: true },
  admin: { type: String, required: true },
  at: { type: Date, required: true },
  reason: { type: String, required: true, maxlength: 300 },
  entries: [
    {
      _id: false,
      key: { type: String, required: true },
      reference: String,
      partnerId: String,
      partner: String,
      source: String,
      paymentId: String,
      amount: Number,
      coupon: String,
      marginRate: Number,
      plan: String,
      service: String,
      orderedAt: Date,
      paise: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },
    },
  ],
});
schema.index({ "entries.key": 1 }, { unique: true });
const Corrections = model("ProcurementCorrection", schema);
export const CommissionCorrections = model(
  "CommissionCorrection",
  schema.clone(),
);
export const paid = (r: Row) => r.status === "successful";
export const sale = (r: Row) => paid(r) || (!r.custom && r.status === "free");
const revenue = (r: Row) => (paid(r) ? r.amount : 0);
const commission = (r: Row) => (paid(r) ? (r.commission ?? 0) : 0);
export const sum = <T>(rows: T[], value: (r: T) => number) =>
  rows.reduce((n, r) => n + value(r), 0);
export const unique = (ids: (string | null | undefined)[]) =>
  new Set(ids.filter(Boolean)).size;
export function metrics(rows: Row[], showProfit: boolean) {
  const orders = rows.filter(sale);
  const unresolved = orders.filter(
    (r) => paid(r) && r.commission === null,
  ).length;
  const net = sum(orders, revenue),
    earned = sum(orders, commission);
  const settled = sum(orders, (r) => (r.paidOut ? commission(r) : 0));
  const missing = orders.filter((r) => r.cost == null).length;
  const cost = sum(orders, (r) => r.cost ?? 0);
  const spread = missing || !orders.length ? null : net - cost;
  const estimate = sum(orders, (r) => {
    if (r.cost == null || !paid(r)) return 0;
    // For old sales without a rate snapshot retain the original recorded tax.
    return r.marginRate == null
      ? r.tax
      : r.amount - r.cost - realisedMargin(r.amount, r.cost, r.marginRate);
  });
  const gross = spread == null ? null : spread - estimate;
  return {
    orders: orders.length,
    customers: unique(orders.map((r) => r.driver)),
    collection: net,
    custom: sum(rows, (r) => (paid(r) && r.custom ? r.amount : 0)),
    revenue: net,
    discount: sum(orders, (r) => r.discount),
    wallet: sum(orders, (r) => r.wallet),
    tax: sum(orders, (r) => r.tax),
    unresolved,
    knownCommission: earned,
    commission: unresolved ? null : earned,
    paid: settled,
    pending: unresolved ? null : earned - settled,
    ...(showProfit
      ? {
          missing,
          cost,
          spread,
          estimatedTax: spread == null ? null : estimate,
          gross,
          afterCommission: unresolved || gross == null ? null : gross - earned,
          margin:
            gross != null && net > 0
              ? Math.round((gross * 10000) / net) / 100
              : null,
        }
      : {}),
  };
}
const identity = (row: Row) => row.costKey ?? row.id;
export async function resolveCosts(rows: Row[]) {
  const gaps = rows.filter((r) => sale(r) && r.cost == null);
  if (!gaps.length) return;
  const batches = await Corrections.find({
    "entries.key": { $in: gaps.map(identity) },
  })
    .select("entries")
    .lean();
  const amounts = new Map(
    batches.flatMap((b) => b.entries.map((e) => [e.key, e] as const)),
  );
  for (const row of gaps) {
    const amount = amounts.get(identity(row));
    if (amount != null) {
      row.cost = amount.paise;
      if (amount.marginRate != null) row.marginRate = amount.marginRate;
      row.costSource = "Correction";
    }
  }
}
export async function correctionScreen(
  req: Request,
  res: Response,
  rows: Row[],
  names: Map<string, string>,
) {
  const referral = req.path === "/business/commissions";
  const Model = referral ? CommissionCorrections : Corrections;
  const orders = rows.filter(sale);
  const missing = orders
    .filter((r) =>
      referral ? paid(r) && r.commission === null : r.cost == null,
    )
    .map((r) => ({
      key: identity(r),
      ...(referral
        ? {
            partner: r.partner,
            partnerId: r.partnerId,
            source: r.source,
            paymentId: r.paymentId,
            coupon: r.coupon,
            blocked: r.commissionBlock,
            issue: r.commissionIssue,
          }
        : {}),
      reference: r.orderId || r.id,
      plan: r.plan || r.request || "Unknown plan",
      custom: !referral && !!r.custom,
      amount: r.amount,
      marginRate: referral ? undefined : r.marginRate,
      planKey: r.planKey,
      service: names.get(r.service) ?? r.service,
      code: r.service,
      orderedAt: r.verified ?? r.created,
      price: r.price,
    }));
  if (req.method === "GET") {
    const ids = new Set(orders.map(identity));
    const batches = await Model.find({ "entries.key": { $in: [...ids] } })
      .sort({ at: -1 })
      .lean();
    const history = batches.flatMap((b) =>
      b.entries
        .filter((e) => ids.has(e.key))
        .map((e) => ({ ...e, admin: b.admin, reason: b.reason, at: b.at })),
    );
    res.json({ missing, history });
    return;
  }
  const { items, reason, confirmZero } = req.body ?? {};
  if (
    !Array.isArray(items) ||
    !items.length ||
    items.length > 100 ||
    typeof reason !== "string" ||
    reason.trim().length < 3 ||
    reason.length > 300
  ) {
    res.status(400).json({
      message: "Select 1–100 orders and enter a reason or invoice reference.",
    });
    return;
  }
  const available = new Map(missing.map((r) => [r.key, r]));
  const entries = [];
  for (const item of items) {
    if (
      !item ||
      typeof item.key !== "string" ||
      !Number.isSafeInteger(item.paise) ||
      item.paise < 0 ||
      item.paise > 10000000000 ||
      (item.paise === 0 && confirmZero !== true)
    ) {
      res
        .status(400)
        .json({ message: "Check amounts and confirm every zero entry." });
      return;
    }
    const row = available.get(item.key);
    if (
      !row ||
      row.planKey !== item.planKey ||
      row.reference !== item.reference
    ) {
      res.status(409).json({
        message:
          "An order changed, is outside these filters or already has a recorded amount. Reopen the list and review again.",
      });
      return;
    }
    if (
      referral &&
      (row.blocked ||
        !row.partnerId ||
        !row.paymentId ||
        row.partnerId !== item.partnerId ||
        row.paymentId !== item.paymentId ||
        row.amount !== item.amount ||
        row.source !== item.source)
    ) {
      res.status(409).json({
        message:
          "Partner, payment or withdrawal evidence changed. Refresh and verify the order.",
      });
      return;
    }
    available.delete(item.key);
    if (row.custom && !validRate(item.marginRate)) {
      res.status(400).json({
        message: "Enter a GST rate for each historical payment request.",
      });
      return;
    }
    entries.push({
      ...row,
      paise: item.paise,
      marginRate: row.custom ? item.marginRate : row.marginRate,
    });
  }
  try {
    await Model.init();
    const saved = await Model.create({
      actor: req.user!._id,
      admin: req.user!.email,
      at: new Date(),
      reason: reason.trim(),
      entries,
    });
    res.locals.change = {
      target: saved.id,
      subjectId: saved._id,
      after: { orders: entries.length },
    };
    res.status(201).json({ count: entries.length });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        message:
          "Another admin has already recorded a correction. Reopen to refresh.",
      });
      return;
    }
    throw error;
  }
}
