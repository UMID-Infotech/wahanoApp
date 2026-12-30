import { Subscription } from "../reviews/models.js";
import { Payment, Request as Bill } from "../finance/models.js";
const redeemed = { status: { $in: ["active", "expired"] } };
import { createHash } from "node:crypto";
import type { Types } from "mongoose";
import Coupon from "./Coupon.js";
import { CouponError, expired } from "./couponService.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { paidFilter, partnerSales } from "../agents/agentCommission.js";
import User from "../users/User.js";

// Completed zero-payable orders use a coupon but do not earn a commission.
const successful = {
  status: "confirmed" as const,
  $or: [{ totalAmount: 0 }, paidFilter],
};
export async function usedUp(ids: Types.ObjectId[]) {
  const totals = await Application.aggregate<{
    _id: Types.ObjectId;
    count: number;
  }>([
    { $match: { ...successful, "coupon.couponId": { $in: ids } } },
    { $group: { _id: "$coupon.couponId", count: { $sum: 1 } } },
  ]);
  const result = new Map(totals.map((t) => [String(t._id), t.count]));
  const review = await Subscription.aggregate([
    { $match: { ...redeemed, couponId: { $in: ids } } },
    { $group: { _id: "$couponId", count: { $sum: 1 } } },
  ]);
  const combos = await Bill.aggregate([
    { $match: { status: "paid", "comboCoupon.couponId": { $in: ids } } },
    { $group: { _id: "$comboCoupon.couponId", count: { $sum: 1 } } },
  ]);
  for (const r of [...review, ...combos])
    result.set(String(r._id), (result.get(String(r._id)) ?? 0) + r.count);
  return result;
}
export async function usage(ids: Types.ObjectId[]) {
  const sales = await Application.find({
    ...successful,
    "coupon.couponId": { $in: ids },
  })
    .sort({ createdAt: -1 })
    .select(
      "coupon driver.name driver.phone plan.name subtotalAmount gstAmount totalAmount applicationNumber createdAt commissionRole",
    )
    .lean();
  const partners = await User.find({
    _id: {
      $in: sales.flatMap((s) => (s.coupon?.agent ? [s.coupon.agent] : [])),
    },
  })
    .select("name role")
    .lean();
  const people = new Map(partners.map((p) => [String(p._id), p]));
  const earned = new Map(
    (partners.length
      ? await partnerSales(partners, { includeVerifiedZero: true })
      : []
    ).map((s) => [String(s._id), s.commission.amount]),
  );
  const items = sales.map((s) => {
    const c = s.coupon!,
      partner = people.get(String(c.agent));
    return {
      couponId: String(c.couponId),
      code: c.code,
      partner: partner?.name,
      role: s.commissionRole ?? partner?.role,
      owner: c.agent ? "Partner" : "Admin",
      applicationNumber: s.applicationNumber,
      name: s.driver.name,
      phone: s.driver.phone,
      planName: s.plan.name,
      service: "SAFAR_SURAKSHA",
      price: s.subtotalAmount,
      discountAmount: c.discountAmount ?? 0,
      gst: s.gstAmount,
      totalAmount: s.totalAmount,
      payment: s.totalAmount === 0 ? "Zero payable" : "Paid",
      commission:
        c.agent && s.totalAmount > 0 ? (earned.get(String(s._id)) ?? null) : 0,
      createdAt: s.createdAt,
    };
  });
  const subscriptions = await Subscription.find({
    ...redeemed,
    couponId: { $in: ids },
  })
    .populate<{ driver: { name: string; phone: string } }>(
      "driver",
      "name phone",
    )
    .lean();
  const receipts = await Payment.find({
    subscription: { $in: subscriptions.map((s) => s._id) },
  })
    .populate<{ partner: { name: string; role: string } | null }>(
      "partner",
      "name role",
    )
    .lean();
  const bySub = new Map(receipts.map((p) => [String(p.subscription), p]));
  for (const sub of subscriptions) {
    const p = bySub.get(String(sub._id));
    if (!p) continue;
    items.push({
      couponId: String(sub.couponId),
      code: sub.couponCode ?? "",
      partner: p.partner?.name,
      role: p.partner?.role,
      owner: p.source === "direct" ? "Admin" : "Partner",
      applicationNumber: "REV-" + sub._id,
      name: sub.driver?.name ?? "",
      phone: sub.driver?.phone ?? "",
      planName: sub.terms?.name ?? "Review",
      service: "REVIEW_RATING",
      price: p.pricePaise / 100,
      discountAmount: p.discountPaise / 100,
      gst: p.taxPaise / 100,
      totalAmount: p.amountPaise / 100,
      payment: p.amountPaise ? "Paid" : "Zero payable",
      commission: p.commissionPaise / 100,
      createdAt: p.verifiedAt ?? p.createdAt,
    });
  }
  const bills = await Bill.find({
    status: "paid",
    "comboCoupon.couponId": { $in: ids },
  })
    .select("+comboCoupon")
    .populate<{ driver: { name: string; phone: string } }>(
      "driver",
      "name phone",
    )
    .lean();
  const payments = await Payment.find({
    request: { $in: bills.map((b) => b._id) },
    status: "successful",
  })
    .populate<{ partner: { name: string; role: string } | null }>(
      "partner",
      "name role",
    )
    .lean();
  const byRequest = new Map(payments.map((p) => [String(p.request), p]));
  for (const bill of bills) {
    const c = bill.comboCoupon,
      p = byRequest.get(String(bill._id));
    if (!p?.verifiedAt || !c) continue;
    items.push({
      couponId: String(c.couponId),
      code: c.code ?? "",
      partner: p.partner?.name,
      role: p.partner?.role,
      owner: p.source === "direct" ? "Admin" : "Partner",
      applicationNumber: p.orderId,
      name: bill.driver?.name ?? "",
      phone: bill.driver?.phone ?? "",
      planName: bill.purpose,
      service: c.serviceCode ?? "",
      price: p.pricePaise / 100,
      discountAmount: p.discountPaise / 100,
      gst: p.taxPaise / 100,
      totalAmount: p.amountPaise / 100,
      payment: "Paid",
      commission: p.commissionPaise / 100,
      createdAt: p.verifiedAt,
    });
  }
  items.sort((a, b) => +b.createdAt - +a.createdAt);
  const groups = new Map<string, typeof items>();
  for (const item of items) {
    const list = groups.get(item.couponId) ?? [];
    list.push(item);
    groups.set(item.couponId, list);
  }
  return groups;
}
export const sum = (
  items: Array<{ commission: number | null; discountAmount: number }>,
  key: "commission" | "discountAmount",
) =>
  items.reduce(
    (n, item) => (item[key] == null ? n : n + Math.round(item[key] * 100)),
    0,
  ) / 100;

// Compare-and-swap against the coupon revision so two checkouts cannot reserve the last slot.
// Count committed sales before clearing holds. This works on standalone local MongoDB as well.
export async function reserve(id: Types.ObjectId, phone: string, key?: string) {
  const customer = createHash("sha256").update(phone).digest("hex");
  for (let n = 0; n < 10; n++) {
    const c = await Coupon.findById(id).select("+holds").lean();
    if (!c || c.status !== "active" || expired(c))
      throw new CouponError("Coupon unavailable.");
    if (!c.maxUses && !c.perCustomer) return;
    const holds = (c.holds ?? []).filter((h) => h.until > new Date());
    if (key && holds.some((h) => h.key === key && h.customer === customer))
      return;
    const filter = { ...successful, "coupon.couponId": id };
    const combo = { status: "paid", "comboCoupon.couponId": id };
    const [total, mine, subscriptions, personal, combos, ownCombos] =
      await Promise.all([
        c.maxUses ? Application.countDocuments(filter) : 0,
        c.perCustomer
          ? Application.countDocuments({ ...filter, "driver.phone": phone })
          : 0,
        c.maxUses
          ? Subscription.countDocuments({ ...redeemed, couponId: id })
          : 0,
        c.perCustomer
          ? Subscription.countDocuments({
              ...redeemed,
              couponId: id,
              customerHash: customer,
            })
          : 0,
        c.maxUses ? Bill.countDocuments(combo) : 0,
        c.perCustomer
          ? Bill.countDocuments({
              ...combo,
              "comboCoupon.customerHash": customer,
            })
          : 0,
      ]);
    if (c.maxUses && total + combos + subscriptions + holds.length >= c.maxUses)
      throw new CouponError("Coupon usage limit reached.");
    if (
      c.perCustomer &&
      mine +
        ownCombos +
        personal +
        holds.filter((h) => h.customer === customer).length >=
        c.perCustomer
    )
      throw new CouponError("Coupon limit reached for this mobile number.");
    if (!key) return;
    holds.push({ key, customer, until: new Date(Date.now() + 15 * 60000) });
    const result = await Coupon.updateOne(
      {
        _id: id,
        status: "active",
        revision: c.revision ?? null,
        updatedAt: c.updatedAt,
      },
      { $set: { holds }, $inc: { revision: 1 } },
      { timestamps: false },
    );
    if (result.modifiedCount) return;
  }
  throw new CouponError("Coupon is busy. Please try again.");
}
export async function releaseCoupon(key: string) {
  await Coupon.updateOne(
    { "holds.key": key },
    { $pull: { holds: { key } }, $inc: { revision: 1 } },
    { timestamps: false },
  );
}
