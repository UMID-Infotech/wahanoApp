import type { Types } from "mongoose";
import { ROLES, type Role } from "../../constants/roles.js";
import { Commission, Payment } from "../finance/models.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import Application, {
  type ISafarSurakshaApplication,
} from "../safar-suraksha/SafarSurakshaApplication.js";
import { commission, nextMonth } from "../rules/policy.js";
import { activeRules, reportCommissionRule, safar } from "../rules/rules.js";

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
        {
          "receipt.commissionPaise": includeVerifiedZero
            ? { $gte: 0 }
            : { $gt: 0 },
        },
      ],
    },
  },
];
export async function priceReferral(
  partner: Types.ObjectId,
  role: Role,
  at: Date,
) {
  const month = getMonthKey(at);
  const [rule, totals] = await Promise.all([
    activeRules("commission", safar, at),
    Application.aggregate([
      {
        $match: {
          ...paidFilter,
          "coupon.agent": partner,
          "payment.paidAt": {
            $gte: new Date(month + "-01T00:00:00+05:30"),
            $lt: nextMonth(at),
          },
        },
      },
      ...verifiedLedger(),
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          last: { $max: "$commissionOrdinal" },
        },
      },
    ]),
  ]);
  const ordinal = Math.max(totals[0]?.count ?? 0, totals[0]?.last ?? 0) + 1;
  return {
    commissionOrdinal: ordinal,
    commissionMonth: month,
    commissionVersion: rule.version,
    commissionRole: role,
    commissionAmount:
      commission(rule.values, role === ROLES.OFF_ROLE_AGENT, ordinal) / 100,
  };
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
    .select("payment partner status ordinal")
    .lean();
  const entries = new Map(
    commissions.map((c) => [String(c.payment) + String(c.partner), c]),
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
        s.commissionOrdinal ?? entry?.ordinal ?? (counts.get(key) ?? 0) + 1;
      // Coupon history includes verified zero receipts without advancing the tier.
      if (s.receipt?.commissionPaise !== 0)
        counts.set(key, Math.max(ordinal, counts.get(key) ?? 0));
      // Never use legacy coupon.commissionAmount: it held the customer discount.
      const saved =
        requests.get(id) ??
        (s.receipt ? s.receipt.commissionPaise / 100 : undefined) ??
        (s.commissionOrdinal ? s.coupon!.commissionAmount : undefined);
      // A missing amount must never become a payable zero or use today's role.
      const role = s.commissionRole;
      const historical =
        saved == null &&
        (role === ROLES.ON_ROLE_AGENT || role === ROLES.OFF_ROLE_AGENT)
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
