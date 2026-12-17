import { isObjectIdOrHexString } from "mongoose";
import { Wallet, Batch, Ledger, Payment } from "./models.js";
import { activeRules } from "../rules/rules.js";
import { locked } from "./wallet.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
import Application from "../safar-suraksha/SafarSurakshaApplication.js";
export const wallets = async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const id = req.user.role === "driver" ? String(req.user._id) : req.params.id;
    if (id && !isObjectIdOrHexString(id)) {
        res.status(404).json({ message: "Driver unavailable." });
        return;
    }
    const users = await User.find({ role: "driver", ...(id ? { _id: id } : {}) })
        .select("name phone")
        .sort({ name: 1 })
        .lean();
    if (id && !users.length) {
        res.status(404).json({ message: "Driver unavailable." });
        return;
    }
    const rows = await Wallet.find({
        driver: { $in: users.map((u) => u._id) },
    }).lean();
    const byDriver = new Map(rows.map((w) => [String(w.driver), w]));
    const service = req.user.role === "admin" ? req.query.serviceId : null;
    if (service &&
        (!isObjectIdOrHexString(service) ||
            !(await Service.exists({ _id: service })))) {
        res.status(400).json({ message: "Unknown service." });
        return;
    }
    const filter = {
        ...(service
            ? {
                payment: {
                    $in: (await Payment.find({ service: String(service) })
                        .select("_id")
                        .lean()).map((p) => p._id),
                },
            }
            : {}),
        wallet: { $in: rows.map((w) => w._id) },
    };
    const batches = await Batch.find(filter)
        .select("wallet payment issued remaining unlockAt expiresAt createdAt")
        .sort({ unlockAt: 1, _id: 1 })
        .lean();
    const now = new Date();
    const { values: rules } = await activeRules("wallet");
    function empty() {
        return {
            earned: 0,
            redeemed: 0,
            available: 0,
            locked: 0,
            expired: 0,
            next: null,
        };
    }
    const sums = new Map();
    const history = batches.map((b) => {
        const key = String(b.wallet), sum = sums.get(key) ?? empty();
        const status = !b.remaining
            ? "Redeemed"
            : b.expiresAt && b.expiresAt <= now
                ? "Expired"
                : b.unlockAt > now
                    ? "Locked"
                    : "Available";
        sum.earned += b.issued;
        sum.redeemed += b.issued - b.remaining;
        if (status === "Locked") {
            sum.locked += b.remaining;
            sum.next ??= b.unlockAt;
        }
        if (status === "Expired")
            sum.expired += b.remaining;
        if (status === "Available")
            sum.available += b.remaining;
        sums.set(key, sum);
        return {
            id: b._id,
            payment: b.payment,
            issued: b.issued,
            remaining: b.remaining,
            unlockAt: b.unlockAt,
            expiresAt: b.expiresAt,
            status,
        };
    });
    if (service) {
        for (const sum of sums.values())
            sum.redeemed = 0;
        for (const entry of await Ledger.find({ ...filter, kind: "redeem" })
            .select("wallet coins")
            .lean()) {
            const key = String(entry.wallet), sum = sums.get(key) ?? empty();
            sum.redeemed += entry.coins;
            sums.set(key, sum);
        }
    }
    const accounts = users
        .filter((u) => id || !service || sums.has(String(byDriver.get(String(u._id))?._id)))
        .map((u) => {
        const w = byDriver.get(String(u._id)), sum = sums.get(String(w?._id)) ?? empty();
        const reserved = !service && w && locked(w, now)
            ? Math.min(w.reserved ?? 0, sum.available)
            : 0;
        const available = sum.available - reserved;
        return {
            id: u._id,
            name: u.name,
            phone: u.phone,
            ...sum,
            unused: sum.locked + sum.available,
            available,
            reserved,
            value: available * rules.coinPaise,
        };
    });
    if (!id) {
        res.json({ accounts, rules });
        return;
    }
    const entries = await Ledger.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .lean();
    const payments = await Payment.find({
        _id: { $in: entries.map((e) => e.payment) },
        driver: id,
    })
        .select("orderId service application subscription")
        .lean();
    const services = await Service.find({
        _id: { $in: payments.map((p) => p.service) },
    })
        .select("name")
        .lean();
    const apps = await Application.find({
        _id: {
            $in: payments.flatMap((p) => (p.application ? [p.application] : [])),
        },
        user: id,
    })
        .select("applicationNumber")
        .lean();
    const names = new Map(services.map((s) => [String(s._id), s.name]));
    const numbers = new Map(apps.map((a) => [String(a._id), a.applicationNumber]));
    const purchases = new Map(payments.map((p) => [
        String(p._id),
        {
            service: names.get(String(p.service)),
            purchase: numbers.get(String(p.application)) ?? p.subscription ?? p.orderId,
        },
    ]));
    const info = new Map(history.map((h) => [String(h.id), h]));
    res.json({
        account: accounts[0],
        rules,
        batches: history.map((b) => ({
            ...b,
            ...purchases.get(String(b.payment)),
        })),
        entries: entries.map((e) => {
            const b = info.get(String(e.batch));
            return {
                id: e._id,
                at: e.createdAt,
                kind: e.kind,
                coins: e.coins,
                value: e.coins * e.coinPaise,
                ...purchases.get(String(e.payment)),
                unlockAt: e.kind === "credit" ? b?.unlockAt : null,
                status: e.kind === "credit" ? b?.status : "Redeemed",
            };
        }),
    });
};
//# sourceMappingURL=walletRoutes.js.map