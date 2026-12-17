import { Subscription } from "../reviews/models.js";
import { Payment } from "../finance/models.js";
const redeemed = { status: { $in: ["active", "expired"] } };
import { createHash } from "node:crypto";
import Coupon from "./Coupon.js";
import { CouponError, expired } from "./couponService.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { paidFilter, partnerSales } from "../agents/agentCommission.js";
import User from "../users/User.js";
// Completed zero-payable orders use a coupon but do not earn a commission.
const successful = {
    status: "confirmed",
    $or: [{ totalAmount: 0 }, paidFilter],
};
export async function usedUp(ids) {
    const totals = await Application.aggregate([
        { $match: { ...successful, "coupon.couponId": { $in: ids } } },
        { $group: { _id: "$coupon.couponId", count: { $sum: 1 } } },
    ]);
    const result = new Map(totals.map((t) => [String(t._id), t.count]));
    const review = await Subscription.aggregate([
        { $match: { ...redeemed, couponId: { $in: ids } } },
        { $group: { _id: "$couponId", count: { $sum: 1 } } },
    ]);
    for (const r of review)
        result.set(String(r._id), (result.get(String(r._id)) ?? 0) + r.count);
    return result;
}
export async function usage(ids) {
    const sales = await Application.find({
        ...successful,
        "coupon.couponId": { $in: ids },
    })
        .sort({ createdAt: -1 })
        .select("coupon driver.name driver.phone plan.name subtotalAmount gstAmount totalAmount applicationNumber createdAt commissionRole")
        .lean();
    const partners = await User.find({
        _id: {
            $in: sales.flatMap((s) => (s.coupon?.agent ? [s.coupon.agent] : [])),
        },
    })
        .select("name role")
        .lean();
    const people = new Map(partners.map((p) => [String(p._id), p]));
    const earned = new Map((partners.length ? await partnerSales(partners) : []).map((s) => [
        String(s._id),
        s.commission.amount,
    ]));
    const items = sales.map((s) => {
        const c = s.coupon, partner = people.get(String(c.agent));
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
            commission: earned.get(String(s._id)) ?? 0,
            createdAt: s.createdAt,
        };
    });
    const subscriptions = await Subscription.find({
        ...redeemed,
        couponId: { $in: ids },
    })
        .populate("driver", "name phone")
        .lean();
    const receipts = await Payment.find({
        subscription: { $in: subscriptions.map((s) => s._id) },
    })
        .populate("partner", "name role")
        .lean();
    const bySub = new Map(receipts.map((p) => [String(p.subscription), p]));
    for (const sub of subscriptions) {
        const p = bySub.get(String(sub._id));
        if (!p)
            continue;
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
    items.sort((a, b) => +b.createdAt - +a.createdAt);
    const groups = new Map();
    for (const item of items) {
        const list = groups.get(item.couponId) ?? [];
        list.push(item);
        groups.set(item.couponId, list);
    }
    return groups;
}
export const sum = (items, key) => items.reduce((n, item) => n + Math.round(item[key] * 100), 0) / 100;
// Compare-and-swap against the coupon revision so two checkouts cannot reserve the last slot.
// Count committed sales before clearing holds. This works on standalone local MongoDB as well.
export async function reserve(id, phone, key) {
    const customer = createHash("sha256").update(phone).digest("hex");
    for (let n = 0; n < 10; n++) {
        const c = await Coupon.findById(id).select("+holds").lean();
        if (!c || c.status !== "active" || expired(c))
            throw new CouponError("Coupon unavailable.");
        if (!c.maxUses && !c.perCustomer)
            return;
        const holds = (c.holds ?? []).filter((h) => h.until > new Date());
        if (key && holds.some((h) => h.key === key && h.customer === customer))
            return;
        const filter = { ...successful, "coupon.couponId": id };
        const [total, mine, subscriptions, personal] = await Promise.all([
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
        ]);
        if (c.maxUses && total + subscriptions + holds.length >= c.maxUses)
            throw new CouponError("Coupon usage limit reached.");
        if (c.perCustomer &&
            mine + personal + holds.filter((h) => h.customer === customer).length >=
                c.perCustomer)
            throw new CouponError("Coupon limit reached for this mobile number.");
        if (!key)
            return;
        holds.push({ key, customer, until: new Date(Date.now() + 15 * 60000) });
        const result = await Coupon.updateOne({
            _id: id,
            status: "active",
            revision: c.revision ?? null,
            updatedAt: c.updatedAt,
        }, { $set: { holds }, $inc: { revision: 1 } }, { timestamps: false });
        if (result.modifiedCount)
            return;
    }
    throw new CouponError("Coupon is busy. Please try again.");
}
export async function releaseCoupon(key) {
    await Coupon.updateOne({ "holds.key": key }, { $pull: { holds: { key } }, $inc: { revision: 1 } }, { timestamps: false });
}
//# sourceMappingURL=redemptions.js.map