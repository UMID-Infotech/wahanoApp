import { Schema, model } from "mongoose";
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
const eligible = (row) => !row.custom && ["successful", "free"].includes(row.status);
const identity = (row) => row.costKey ?? row.id;
export async function resolveCosts(rows) {
    const gaps = rows.filter((r) => eligible(r) && r.cost == null);
    if (!gaps.length)
        return;
    const batches = await Corrections.find({
        "entries.key": { $in: gaps.map(identity) },
    })
        .select("entries")
        .lean();
    const amounts = new Map(batches.flatMap((b) => b.entries.map((e) => [e.key, e.paise])));
    for (const row of gaps) {
        const amount = amounts.get(identity(row));
        if (amount != null) {
            row.cost = amount;
            row.costSource = "Correction";
        }
    }
}
export async function costScreen(req, res, rows, names) {
    const orders = rows.filter(eligible);
    const missing = orders
        .filter((r) => r.cost == null)
        .map((r) => ({
        key: identity(r),
        reference: r.orderId || r.id,
        plan: r.plan || "Unknown plan",
        planKey: r.planKey,
        service: names.get(r.service) ?? r.service,
        code: r.service,
        orderedAt: r.verified ?? r.created,
        price: r.price,
    }));
    if (req.method === "GET") {
        const ids = new Set(orders.map(identity));
        const batches = await Corrections.find({ "entries.key": { $in: [...ids] } })
            .sort({ at: -1 })
            .lean();
        const history = batches.flatMap((b) => b.entries
            .filter((e) => ids.has(e.key))
            .map((e) => ({ ...e, admin: b.admin, reason: b.reason, at: b.at })));
        res.json({ missing, history });
        return;
    }
    const { items, reason, confirmZero } = req.body ?? {};
    if (!Array.isArray(items) ||
        !items.length ||
        items.length > 100 ||
        typeof reason !== "string" ||
        reason.trim().length < 3 ||
        reason.length > 300) {
        res.status(400).json({
            message: "Select 1–100 orders and enter a reason or invoice reference.",
        });
        return;
    }
    const available = new Map(missing.map((r) => [r.key, r]));
    const entries = [];
    for (const item of items) {
        if (!item ||
            typeof item.key !== "string" ||
            !Number.isSafeInteger(item.paise) ||
            item.paise < 0 ||
            item.paise > 10000000000 ||
            (item.paise === 0 && confirmZero !== true)) {
            res
                .status(400)
                .json({ message: "Check costs and confirm any zero costs." });
            return;
        }
        const row = available.get(item.key);
        if (!row ||
            row.planKey !== item.planKey ||
            row.reference !== item.reference) {
            res.status(409).json({
                message: "An order changed, is outside these filters or already has a cost. Reopen the list and review again.",
            });
            return;
        }
        available.delete(item.key);
        entries.push({ ...row, paise: item.paise });
    }
    try {
        await Corrections.init();
        const saved = await Corrections.create({
            actor: req.user._id,
            admin: req.user.email,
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
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(409).json({
                message: "Another admin has already recorded a cost. Reopen to refresh.",
            });
            return;
        }
        throw error;
    }
}
//# sourceMappingURL=costs.js.map