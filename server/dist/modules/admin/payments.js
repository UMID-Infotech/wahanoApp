import express from "express";
import { Payment } from "../finance/models.js";
import { Checkout } from "../finance/wallet.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
import { Subscription } from "../reviews/models.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
const paise = (n = 0) => Math.round(n * 100);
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
const key = (value) => (value ? String(value) : undefined);
async function report() {
    const [ledger, apps, tickets, products] = await Promise.all([
        Payment.find().lean(),
        Application.find()
            .select("createdAt user driver.name driver.phone plan.name plan.priceAmount payment.orderId payment.paymentId payment.amount payment.paidAt walletCheckout status totalAmount subtotalAmount gstAmount walletDiscountPaise coupon commissionRole")
            .lean(),
        Checkout.find({ state: { $ne: "complete" }, total: { $gt: 0 } })
            .select("createdAt driver plan.name coupon orderId failedPaymentId partnerRole total gst discount outcome state expires")
            .lean(),
        Service.find().select("code").lean(),
    ]);
    const ids = new Set();
    for (const person of [
        ...ledger.flatMap((p) => [p.driver, p.partner]),
        ...apps.flatMap((a) => [a.user, a.coupon?.agent]),
        ...tickets.flatMap((t) => [t.driver, t.coupon?.agent]),
    ])
        if (person)
            ids.add(String(person));
    const [people, subs] = await Promise.all([
        User.find({ _id: { $in: [...ids] } })
            .select("name phone role")
            .lean(),
        Subscription.find({
            _id: {
                $in: ledger.flatMap((p) => (p.subscription ? [p.subscription] : [])),
            },
        })
            .select("terms.name couponCode expires")
            .lean(),
    ]);
    const users = new Map(people.map((u) => [String(u._id), u]));
    const product = new Map(products.map((s) => [String(s._id), s.code]));
    const subscriptions = new Map(subs.map((s) => [String(s._id), s]));
    const applications = new Map(apps.map((a) => [String(a._id), a]));
    const byOrder = new Map(apps.flatMap((a) => a.payment?.orderId ? [[a.payment.orderId, a]] : []));
    const usedApps = new Set(), usedTickets = new Set();
    const rows = [];
    function customer(driver, partner, role) {
        const user = users.get(String(driver)), agent = users.get(String(partner));
        const kind = role ?? agent?.role;
        return {
            driver: key(driver),
            name: user?.name,
            phone: user?.phone,
            partner: agent?.name,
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
        if (a)
            usedApps.add(String(a._id));
        usedTickets.add(String(p._id));
        const paid = p.status === "successful" &&
            p.paymentId &&
            p.verifiedAt &&
            p.amountPaise > 0;
        const mismatch = a &&
            (paise(a.totalAmount) !== p.amountPaise ||
                (a.payment?.orderId && a.payment.orderId !== p.orderId) ||
                (a.payment?.amount != null &&
                    paise(a.payment.amount) !== p.amountPaise) ||
                (a.payment?.paymentId && a.payment.paymentId !== p.paymentId) ||
                (a.user && String(a.user) !== String(p.driver)));
        const invalid = mismatch ||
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
            service: product.get(String(p.service)) ??
                (p.subscription ? "REVIEW_RATING" : a ? "SAFAR_SURAKSHA" : "UNKNOWN"),
            plan: a?.plan.name ?? sub?.terms?.name,
            coupon: a?.coupon?.code ?? sub?.couponCode,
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
            commission: p.commissionPaise,
        });
    }
    for (const a of apps) {
        if (a.walletCheckout)
            usedTickets.add(String(a.walletCheckout));
        if (usedApps.has(String(a._id)))
            continue;
        const payment = a.payment;
        const paid = payment?.paymentId &&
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
            price: paise(a.subtotalAmount ?? a.plan.priceAmount),
            discount: paise(a.coupon?.discountAmount),
            tax: paise(a.gstAmount),
            wallet: a.walletDiscountPaise ?? 0,
            amount: paise(a.totalAmount),
            commission: paise(a.coupon?.commissionAmount),
        });
    }
    const orders = new Set(rows.map((r) => r.orderId).filter(Boolean));
    for (const t of tickets) {
        if (usedTickets.has(String(t._id)) || (t.orderId && orders.has(t.orderId)))
            continue;
        const status = t.outcome === "dismissed"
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
            service: "SAFAR_SURAKSHA",
            plan: t.plan?.name?.en,
            coupon: t.coupon?.code,
            orderId: t.orderId,
            paymentId: t.failedPaymentId,
            status,
            reason: t.outcome === "dismissed"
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
    // A repeated gateway ID must never inflate collections.
    const seen = new Set();
    return rows
        .filter((r) => {
        if (r.status !== "successful" || !r.paymentId)
            return true;
        if (seen.has(r.paymentId))
            return false;
        seen.add(r.paymentId);
        return true;
    })
        .sort((a, b) => +b.created - +a.created || a.id.localeCompare(b.id));
}
export const payments = express.Router();
payments.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
});
function validDay(s) {
    return (/^\d{4}-\d{2}-\d{2}$/.test(s) &&
        Number.isFinite(Date.parse(s)) &&
        new Date(s).toISOString().startsWith(s));
}
payments.get(["/", "/summary", "/customer/:driverId"], async (req, res) => {
    const { from = "", to = "", q = "", source = "", service = "", status = "", page = "1", } = req.query;
    const driver = req.params.driverId;
    if (typeof from !== "string" ||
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
        ![...services, ""].includes(String(service)) ||
        ![...statuses, ""].includes(String(status)) ||
        [source, status, service].some((x) => typeof x !== "string")) {
        res.status(400).json({ message: "Check dates and payment filters." });
        return;
    }
    const start = from ? Date.parse(from + "T00:00:00+05:30") : -Infinity, end = to ? Date.parse(to + "T00:00:00+05:30") + 86400000 : Infinity;
    const query = q.trim().toLowerCase();
    const rows = (await report()).filter((r) => (!driver || driver === r.driver) &&
        +r.created >= start &&
        +r.created < end &&
        (!source || r.source === source) &&
        (!service || r.service === service) &&
        (!status || r.status === status) &&
        (!query ||
            [r.name, r.phone, r.orderId, r.paymentId, r.partner].some((s) => s?.toLowerCase().includes(query))));
    const counts = Object.fromEntries(statuses.map((s) => [s, rows.filter((r) => r.status === s).length]));
    const collected = rows.reduce((n, r) => n + (r.status === "successful" ? r.amount : 0), 0);
    const offset = (Number(page) - 1) * 25;
    res.json({
        counts,
        collected,
        total: rows.length,
        ...(req.path === "/summary"
            ? {}
            : { rows: rows.slice(offset, offset + 25) }),
    });
});
payments.get("/:id", async (req, res) => {
    const row = /^[pat]-[a-f\d]{24}$/.test(req.params.id)
        ? (await report()).find((r) => r.id === req.params.id)
        : undefined;
    if (!row) {
        res.status(404).json({ message: "Payment not found." });
        return;
    }
    res.json(row);
});
//# sourceMappingURL=payments.js.map