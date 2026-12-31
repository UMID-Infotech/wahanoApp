import { CommissionCorrections } from "../admin/costs.js";
import type { Types } from "mongoose";
import { ROLES, type Role } from "../../constants/roles.js";
import { Commission, Payment } from "../finance/models.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import Application, {
  type ISafarSurakshaApplication,
} from "../safar-suraksha/SafarSurakshaApplication.js";
import { commission, nextMonth } from "../rules/policy.js";
import { findActiveRule, reportCommissionRule, safar } from "../rules/rules.js";

export const getMonthKey = (date: Date) =>
  new Date(+date + 19800000).toISOString().slice(0, 7);
// Only captured, amount-matched Razorpay payments are saved by the verification handler.
export const paidFilter = {
  status: "confirmed" as const,
  totalAmount: { $gt: 0 },
  "payment.provider": "razorpay" as const,
  "payment.paidAt": { $type: "date" as const },
  "payment.paymentId": { $type: "string" as const, $ne: "" },
  "payment.orderId": { $type: "string" as const, $ne: "" },
  $expr: { $eq: ["$payment.amount", "$totalAmount"] },
};
// Older checkouts have only a verified application. Where a ledger exists,
// require a matching successful payment in both the tier count and earnings.
const verifiedLedger = (includeVerifiedZero = false) => [
  {
    $lookup: {
      from: Payment.collection.name,
      localField: "_id",
      foreignField: "application",
      as: "ledger",
    },
  },
  {
    $set: {
      receipt: {
        $arrayElemAt: [
          {
            $filter: {
              input: "$ledger",
              as: "p",
              cond: {
                $and: [
                  { $eq: ["$$p.status", "successful"] },
                  { $eq: ["$$p.partner", "$coupon.agent"] },
                  { $eq: [{ $type: "$$p.verifiedAt" }, "date"] },
                  { $eq: ["$$p.paymentId", "$payment.paymentId"] },
                  { $eq: ["$$p.orderId", "$payment.orderId"] },
                  {
                    $eq: [
                      "$$p.amountPaise",
                      { $round: [{ $multiply: ["$totalAmount", 100] }, 0] },
                    ],
                  },
                ],
              },
            },
          },
          0,
        ],
      },
    },
  },
  {
    $match: {
      $or: [
        { "ledger.0": { $exists: false } },
        { "receipt._id": { $exists: true }, "receipt.commissionPaise": null },
        {
          "receipt.commissionPaise": includeVerifiedZero
            ? { $gte: 0 }
            : { $gt: 0 },
        },
      ],
    },
  },
];
// Count only pre-rollout sales here. New captures use the unique ledger
// ordinal as a compare-and-swap across all three checkout paths.
async function priorSales(partner: Types.ObjectId, role: Role, at: Date) {
  const range = {
    $gte: new Date(getMonthKey(at) + "-01T00:00:00+05:30"),
    $lt: nextMonth(at),
  };
  const [legacy, review] = await Promise.all([
    Application.aggregate([
      {
        $match: {
          ...paidFilter,
          "coupon.agent": partner,
          "payment.paidAt": range,
          commissionRole: role,
          commissionVersion: { $gt: 0 },
        },
      },
      ...verifiedLedger(true),
      {
        $lookup: {
          from: Commission.collection.name,
          localField: "walletCheckout",
          foreignField: "payment",
          as: "entries",
        },
      },
      { $match: { "entries.sharedRole": { $exists: false } } },
      { $count: "n" },
    ]),
    Payment.countDocuments({
      partner,
      source: role === ROLES.ON_ROLE_AGENT ? "agent" : "franchise",
      status: "successful",
      verifiedAt: range,
      amountPaise: { $gt: 0 },
      paymentId: { $type: "string", $ne: "" },
      subscription: { $ne: null },
      _id: {
        $in: await Commission.distinct("payment", {
          partner,
          month: getMonthKey(at),
          sharedRole: { $exists: false },
          reviewOrdinal: { $exists: true },
        }),
      },
    }),
  ]);
  return (legacy[0]?.n ?? 0) + review;
}

export async function priceReferral(
  partner: Types.ObjectId,
  role: Role,
  at: Date,
  payment: Types.ObjectId,
  code: string = safar,
) {
  const month = getMonthKey(at),
    filter = { partner, month };
  const rule = await findActiveRule("commission", code, at);
  if (!rule) return undefined;
  const prior = await priorSales(partner, role, at);
  for (let attempt = 0; attempt < 20; attempt++) {
    const last = await Commission.findOne(filter).sort({ ordinal: -1 }).lean();
    // Legacy Safar applications already own some ordinal slots. Keep this
    // storage sequence separate from the role-specific business counter.
    const legacyLast = last?.sharedRole
      ? null
      : await Application.findOne({
          "coupon.agent": partner,
          commissionMonth: month,
          commissionOrdinal: { $gt: 0 },
        })
          .sort({ commissionOrdinal: -1 })
          .select("commissionOrdinal")
          .lean();
    const existing = await Commission.findOne({ partner, payment }).lean();
    const snapshot = (entry: {
      saleNumber?: number | null;
      ordinal: number;
      amountPaise: number;
    }) => ({
      commissionOrdinal: entry.ordinal,
      commissionMonth: month,
      commissionVersion: rule.version,
      commissionRole: role,
      commissionAmount: entry.amountPaise / 100,
    });
    if (existing) return snapshot(existing);
    const saleNumber =
      prior +
      (await Commission.countDocuments({ ...filter, sharedRole: role })) +
      1;
    const amountPaise = commission(
      rule.values,
      role === ROLES.OFF_ROLE_AGENT,
      saleNumber,
    );
    try {
      return snapshot(
        await Commission.create({
          ...filter,
          payment,
          sharedRole: role,
          ordinal:
            Math.max(last?.ordinal ?? 0, legacyLast?.commissionOrdinal ?? 0) +
            1,
          saleNumber,
          appliedTarget: rule.values.target,
          amountPaise,
          rules: rule.id,
          status: "pending",
        }),
      );
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
    }
  }
  throw new Error("Referral allocation busy. Retry settlement.");
}
export async function assignCommission(
  p: InstanceType<typeof Payment>,
  code: string,
) {
  if (
    !p.partner ||
    p.source === "direct" ||
    p.status !== "successful" ||
    !p.paymentId ||
    !p.verifiedAt ||
    p.amountPaise <= 0
  )
    return 0;
  const snapshot = await priceReferral(
    p.partner,
    p.source === "agent" ? ROLES.ON_ROLE_AGENT : ROLES.OFF_ROLE_AGENT,
    p.verifiedAt,
    p._id,
    code,
  );
  return Math.round((snapshot?.commissionAmount ?? 0) * 100);
}
export async function partnerSales(
  partners: { _id: Types.ObjectId; role: Role }[],
  { includeVerifiedZero = false } = {},
) {
  const sales = await Application.aggregate<
    ISafarSurakshaApplication & {
      _id: Types.ObjectId;
      receipt?: {
        commissionPaise: number;
        _id: Types.ObjectId;
        rules?: Types.ObjectId;
        partner?: Types.ObjectId;
      };
    }
  >([
    {
      $match: {
        ...paidFilter,
        "coupon.agent": { $in: partners.map((p) => p._id) },
      },
    },
    ...verifiedLedger(includeVerifiedZero),
    {
      $project: {
        applicationNumber: 1,
        totalAmount: 1,
        "receipt._id": 1,
        "receipt.rules": 1,
        "receipt.partner": 1,
        createdAt: 1,
        "driver.name": 1,
        "plan.name": 1,
        "payment.paidAt": 1,
        "payment.paymentId": 1,
        "payment.orderId": 1,
        coupon: 1,
        commissionOrdinal: 1,
        commissionVersion: 1,
        commissionRole: 1,
        "receipt.commissionPaise": 1,
      },
    },
    { $sort: { "payment.paidAt": 1, _id: 1 } },
  ]);
  const withdrawals = await Withdrawal.find({
    status: "paid",
    application: { $in: sales.map((s) => s._id) },
  })
    .select("application amount")
    .lean();
  const requests = new Map(
    withdrawals.map((w) => [String(w.application), w.amount]),
  );
  const commissions = await Commission.find({
    payment: { $in: sales.flatMap((s) => (s.receipt ? [s.receipt._id] : [])) },
  })
    .select("payment partner status ordinal saleNumber amountPaise")
    .lean();
  const entries = new Map(
    commissions.map((c) => [String(c.payment) + String(c.partner), c]),
  );
  const keys = sales
    .filter((s) => s.receipt?.commissionPaise == null)
    .map((s) => "a-" + s._id);
  const corrections = keys.length
    ? await CommissionCorrections.find({ "entries.key": { $in: keys } })
        .select("entries")
        .lean()
    : [];
  const recorded = new Map(
    corrections.flatMap((b) => b.entries.map((e) => [e.key, e] as const)),
  );
  const counts = new Map<string, number>();
  const result = await Promise.all(
    sales.map(async (s) => {
      const id = String(s._id),
        partner = String(s.coupon!.agent),
        month = getMonthKey(s.payment!.paidAt);

      const key = partner + month;
      const entry = entries.get(String(s.receipt?._id) + partner);
      const ordinal =
        entry?.saleNumber ??
        s.commissionOrdinal ??
        entry?.ordinal ??
        (counts.get(key) ?? 0) + 1;
      // Coupon history includes verified zero receipts without advancing the tier.
      if (s.receipt?.commissionPaise !== 0)
        counts.set(key, Math.max(ordinal, counts.get(key) ?? 0));
      // Never use legacy coupon.commissionAmount: it held the customer discount.
      const correction = recorded.get("a-" + id);
      const matches =
        correction &&
        correction.partnerId === partner &&
        correction.paymentId === s.payment!.paymentId &&
        correction.reference === s.payment!.orderId &&
        correction.amount === Math.round(s.totalAmount * 100);
      const saved =
        requests.get(id) ??
        (entry ? entry.amountPaise / 100 : undefined) ??
        (s.receipt?.commissionPaise != null
          ? s.receipt.commissionPaise / 100
          : undefined) ??
        (matches ? correction.paise / 100 : undefined) ??
        (s.commissionOrdinal ? s.coupon!.commissionAmount : undefined);
      // A missing amount must never become a payable zero or use today's role.
      const role = s.commissionRole;
      const historical =
        saved == null &&
        (role === ROLES.ON_ROLE_AGENT ||
          (role === ROLES.OFF_ROLE_AGENT && !!s.commissionOrdinal))
          ? await reportCommissionRule(s.payment!.paidAt)
          : null;
      const amount =
        saved ??
        (historical &&
        (s.commissionVersion == null ||
          historical.version === s.commissionVersion)
          ? commission(
              historical.values,
              role === ROLES.OFF_ROLE_AGENT,
              ordinal,
            ) / 100
          : null);
      return {
        ...s,
        settled: entry?.status === "paid",
        commission: { amount, month, saleNumberInMonth: ordinal },
      };
    }),
  );
  return result.reverse();
}
