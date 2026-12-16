import { Profile, Vehicle } from "../operations/models.js";
import mongoose from "mongoose";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import Document from "../drivers/DriverDocument.js";
import User from "../users/User.js";
import { Ledger, Payment } from "../finance/models.js";
import { Checkout } from "../finance/wallet.js";
import { isLawyeredConfigured, syncApplicationToLawyered, } from "../../integrations/lawyered/lawyeredService.js";
export function coverage(now, start, end, subscribed) {
    if (end && end <= now)
        return "Expired";
    if (start && start > now)
        return "Pending";
    if (subscribed === false)
        return "Pending";
    return start || subscribed === true ? "Active" : "Awaiting confirmation";
}
function source(agent, role) {
    if (!agent)
        return "Direct";
    return role === "on_role_agent"
        ? "Agent"
        : role === "off_role_agent"
            ? "Wahano Franchise"
            : "Unassigned";
}
export const purchases = async (_req, res) => {
    const [apps, tickets] = await Promise.all([
        Application.find()
            .select("-driver.aadhaarNumber -driver.panNumber")
            .sort({ createdAt: -1 })
            .lean(),
        Checkout.find({ state: { $ne: "complete" }, total: { $gt: 0 } })
            .select("-fingerprint -allocations")
            .lean(),
    ]);
    const ids = apps.map((a) => a._id);
    const users = [
        ...apps.flatMap((a) => [a.user, a.coupon?.agent]),
        ...tickets.flatMap((t) => [t.driver, t.coupon?.agent]),
    ].filter(Boolean);
    const [people, docs, receipts, profiles, vehicles] = await Promise.all([
        User.find({ _id: { $in: users } })
            .select("name phone role registration createdAt driverProfile.vehicleNumber driverProfile.vehicleType")
            .lean(),
        Document.find({ application: { $in: ids } })
            .select("application fileName updatedAt")
            .lean(),
        Payment.find({ application: { $in: ids } }).lean(),
        Profile.find({ driver: { $in: users } })
            .select("driver status vehicle")
            .lean(),
        Vehicle.find({ driver: { $in: users } })
            .select("driver registration category make")
            .lean(),
    ]);
    const byDriver = new Map(profiles.map((profile) => [String(profile.driver), profile]));
    const byVehicle = new Map(vehicles.map((v) => [String(v.driver) + ":" + String(v._id), v]));
    const byUser = new Map(people.map((p) => [String(p._id), p]));
    const byDoc = new Map(docs.map((d) => [String(d.application), d]));
    const byApp = new Map(receipts.map((p) => [String(p.application), p]));
    const coins = new Map();
    for (const line of await Ledger.find({
        payment: { $in: receipts.map((p) => p._id) },
    })
        .select("payment kind coins")
        .lean()) {
        const key = String(line.payment), balance = coins.get(key) ?? { credit: 0, redeem: 0 };
        if (line.kind === "credit")
            balance.credit += line.coins;
        else if (line.kind === "redeem")
            balance.redeem += line.coins;
        coins.set(key, balance);
    }
    const now = new Date();
    const linked = new Set();
    const rows = apps.map((a) => {
        const p = byApp.get(String(a._id)), doc = byDoc.get(String(a._id)), person = byUser.get(String(a.user)), partner = byUser.get(String(a.coupon?.agent)), profile = byDriver.get(String(a.user)), vehicle = byVehicle.get(String(a.user) + ":" + String(profile?.vehicle)), l = a.lawyered;
        const orderId = a.payment?.orderId ?? p?.orderId;
        if (orderId)
            linked.add(orderId);
        if (a.walletCheckout)
            linked.add(String(a.walletCheckout));
        const paid = (a.payment?.paymentId &&
            a.payment.amount === a.totalAmount &&
            a.payment.paidAt) ||
            (p?.status === "successful" &&
                p.paymentId &&
                p.amountPaise === Math.round(a.totalAmount * 100) &&
                p.verifiedAt);
        const payment = paid
            ? "Paid"
            : a.totalAmount === 0 && a.status === "confirmed"
                ? "Zero payable"
                : p?.status === "failed"
                    ? "Failed"
                    : a.status === "cancelled"
                        ? "Cancelled"
                        : a.status === "pending" || p?.status === "pending"
                            ? "Pending"
                            : "Unverified";
        const eligible = a.status === "confirmed" &&
            (payment === "Paid" || payment === "Zero payable");
        const activation = eligible
            ? coverage(now, a.activatedAt, a.expiresAt, l?.hasSubscription)
            : "—";
        return {
            id: a._id,
            number: a.applicationNumber,
            customer: a.user,
            name: a.driver.name,
            phone: a.driver.phone,
            email: a.driver.email,
            business: a.driver.businessName,
            vehicle: vehicle?.registration ?? person?.driverProfile?.vehicleNumber,
            vehicleType: vehicle
                ? [vehicle.make, vehicle.category].filter(Boolean).join(" · ")
                : person?.driverProfile?.vehicleType,
            registered: person?.createdAt,
            registration: profile?.status ?? person?.registration,
            plan: a.plan.name,
            validity: a.plan.validityDays,
            created: a.createdAt,
            status: a.status,
            source: p?.source === "franchise"
                ? "Wahano Franchise"
                : p?.source === "agent"
                    ? "Agent"
                    : source(a.coupon?.agent, a.commissionRole ?? partner?.role),
            partner: partner?.name,
            coupon: a.coupon?.code,
            price: a.subtotalAmount ?? a.plan.priceAmount,
            discount: a.coupon?.discountAmount ?? 0,
            wallet: (a.walletDiscountPaise ?? p?.walletPaise ?? 0) / 100,
            coins: coins.get(String(p?._id)),
            tax: a.gstAmount,
            gst: a.gstPercent,
            total: a.totalAmount,
            commission: p ? p.commissionPaise / 100 : a.coupon?.commissionAmount,
            payment,
            orderId,
            paymentId: a.payment?.paymentId ?? p?.paymentId,
            paidAt: paid || undefined,
            sync: l?.status ?? "Unknown",
            lawyeredUser: l?.userId,
            lawyeredPlan: l?.planId,
            synced: l?.syncedAt,
            attempts: l?.attempts ?? 0,
            lastAttempt: l?.lastAttemptAt,
            error: l?.error,
            activation,
            activated: a.activatedAt,
            expires: a.expiresAt,
            retry: eligible &&
                (a.totalAmount === 0 ||
                    !!(a.payment?.paymentId &&
                        a.payment.paidAt &&
                        a.payment.amount === a.totalAmount)) &&
                l?.status === "failed" &&
                !l.userId &&
                !a.activatedAt &&
                !a.expiresAt &&
                !l.hasSubscription,
            document: doc?.fileName,
            uploaded: doc?.updatedAt,
        };
    });
    // A completed order is already represented by its application. Do not count it twice.
    const open = tickets
        .filter((t) => !linked.has(String(t._id)) && !linked.has(String(t.orderId)))
        .map((t) => {
        const person = byUser.get(String(t.driver)), partner = byUser.get(String(t.coupon?.agent));
        return {
            id: t._id,
            orderId: t.orderId,
            paymentId: t.failedPaymentId,
            created: t.createdAt,
            updated: t.outcomeAt,
            plan: t.plan?.name?.en,
            total: t.total,
            source: source(t.coupon?.agent, t.partnerRole ?? partner?.role),
            coupon: t.coupon?.code,
            partner: partner?.name,
            name: person?.name,
            phone: person?.phone,
            registered: person?.createdAt,
            payment: t.outcome === "failed"
                ? "Failed"
                : t.outcome === "dismissed"
                    ? "Cancelled"
                    : t.outcome ||
                        t.state === "processing" ||
                        t.state === "cancelled" ||
                        (t.expires && t.expires <= now)
                        ? "Unverified"
                        : "Pending",
            reason: t.outcome === "order_error"
                ? "Order creation error"
                : t.outcome === "dismissed"
                    ? "Checkout closed"
                    : t.outcome === "failed"
                        ? "Gateway confirmed failure"
                        : undefined,
            sync: "—",
            activation: "—",
        };
    });
    res.json({ success: true, rows, open, configured: isLawyeredConfigured() });
};
export const retryPurchase = async (req, res) => {
    const id = req.params.id;
    if (!mongoose.isObjectIdOrHexString(id)) {
        res.status(400).json({ success: false, message: "Invalid purchase." });
        return;
    }
    const a = await Application.findById(id).lean();
    if (!a ||
        a.status !== "confirmed" ||
        a.lawyered?.status !== "failed" ||
        a.lawyered.userId ||
        a.lawyered.hasSubscription ||
        a.activatedAt ||
        a.expiresAt ||
        (a.totalAmount !== 0 &&
            (!a.payment?.paymentId ||
                !a.payment.paidAt ||
                a.payment.amount !== a.totalAmount))) {
        res.status(409).json({
            success: false,
            message: "This purchase is not eligible for retry.",
        });
        return;
    }
    if (!isLawyeredConfigured()) {
        res
            .status(503)
            .json({ success: false, message: "Lawyered is not configured." });
        return;
    }
    const result = await syncApplicationToLawyered(a._id, true);
    res.locals.change = {
        before: { status: "failed" },
        after: { result },
        target: a.applicationNumber,
        subjectId: a._id,
    };
    res.json({ success: true, result });
};
//# sourceMappingURL=purchases.js.map