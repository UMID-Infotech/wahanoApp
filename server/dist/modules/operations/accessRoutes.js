import { settings as mailSettings } from "../notifications/settings.js";
import { collections as safar } from "../../config/safarSurakshaCollections.js";
import { readEducationCategories } from "../education/educationCategoryStore.js";
import express from "express";
import mongoose from "mongoose";
import User from "../users/User.js";
import { Activity, Login, Restriction } from "./models.js";
import { mobile } from "./accessPolicy.js";
export const accessRoutes = express.Router();
accessRoutes.patch("/users/:id", async (req, res) => {
    const { blocked, reason } = req.body ?? {};
    if (!mongoose.isObjectIdOrHexString(req.params.id) ||
        typeof blocked !== "boolean" ||
        (blocked &&
            (typeof reason !== "string" || !reason.trim() || reason.length > 200))) {
        res.status(400).json({ message: "Enter a reason (1–200 characters)." });
        return;
    }
    const account = await User.findById(req.params.id).select("+blockedAt +priorStatus");
    if (!account || Boolean(account.blockedAt) === blocked) {
        res.status(409).json({ message: "Account changed. Refresh the list." });
        return;
    }
    if (account.id === req.user?.id) {
        res.status(403).json({ message: "You cannot block yourself." });
        return;
    }
    const now = new Date();
    const update = blocked
        ? {
            $set: {
                blockedAt: now,
                blockReason: reason.trim(),
                priorStatus: account.status,
                status: "suspended",
                sessionsInvalidBefore: now,
            },
            $inc: { sessionVersion: 1 },
        }
        : {
            $set: { status: account.priorStatus ?? "inactive" },
            $unset: { blockedAt: 1, priorStatus: 1, blockReason: 1 },
        };
    const result = await User.updateOne({
        _id: account._id,
        status: account.status,
        blockedAt: account.blockedAt ?? null,
    }, update);
    if (!result.modifiedCount) {
        res.status(409).json({ message: "Account changed. Refresh the list." });
        return;
    }
    res.json({ success: true });
});
accessRoutes.get("/numbers", async (_req, res) => {
    res.json({ rows: await Restriction.find().sort({ updatedAt: -1 }).lean() });
});
accessRoutes.put("/numbers", async (req, res) => {
    const { phone: raw, blocked, reason } = req.body ?? {};
    const phone = typeof raw === "string" ? mobile(raw) : "";
    if (!/^[6-9]\d{9}$/.test(phone) ||
        typeof blocked !== "boolean" ||
        typeof reason !== "string" ||
        !reason.trim() ||
        reason.length > 200) {
        res.status(400).json({
            message: "Enter a valid Indian mobile number and a reason (1–200 characters).",
        });
        return;
    }
    if (blocked && phone === mobile(req.user?.phone ?? "")) {
        res.status(403).json({ message: "You cannot blacklist your own number." });
        return;
    }
    const previous = await Restriction.findOne({ phone }).lean();
    const rule = await Restriction.findOneAndUpdate({ phone }, { $set: { blocked, reason: reason.trim(), changedBy: req.user._id } }, { upsert: true, returnDocument: "after", runValidators: true });
    if (blocked)
        await User.updateMany({
            phone: new RegExp("^\\D*(?:(?:9\\D*1|0)\\D*)?" + phone.split("").join("\\D*") + "\\D*$"),
        }, {
            $set: { sessionsInvalidBefore: new Date() },
            $inc: { sessionVersion: 1 },
        });
    res.locals.change = {
        before: previous ? { blocked: previous.blocked } : null,
        after: { blocked },
        target: "••••••" + phone.slice(-4),
        subjectId: rule._id,
    };
    res.json({ success: true });
});
accessRoutes.get("/history", async (req, res) => {
    const { kind, q, filter, from, to } = req.query;
    const page = Math.max(1, Math.min(100000, Math.floor(Number(req.query.page) || 1)));
    const auth = kind === "login";
    const query = {};
    if (typeof q === "string" && q.trim()) {
        const regex = new RegExp(q
            .trim()
            .slice(0, 80)
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        query.$or = (auth
            ? ["identity", "ip", "browser", "device"]
            : ["identity", "module", "target", "action"]).map((k) => ({ [k]: regex }));
        if (!auth && mongoose.isObjectIdOrHexString(q.trim()))
            query.$or.push({
                _id: new mongoose.Types.ObjectId(q.trim()),
            });
    }
    if (typeof filter === "string" && filter)
        query[auth ? "result" : "action"] = filter;
    const bounds = {};
    for (const [key, value] of [
        ["$gte", from],
        ["$lt", to],
    ]) {
        if (!value)
            continue;
        if (typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            !Number.isFinite(Date.parse(value))) {
            res.status(400).json({ message: "Invalid date" });
            return;
        }
        bounds[key] = new Date(Date.parse(value + "T00:00:00+05:30") + (key === "$lt" ? 86400000 : 0));
    }
    if (Object.keys(bounds).length)
        query.at = bounds;
    const model = auth ? Login.collection : Activity.collection;
    const [rows, total] = await Promise.all([
        model
            .find(query)
            .sort({ at: -1, _id: -1 })
            .skip((page - 1) * 20)
            .limit(20)
            .toArray(),
        model.countDocuments(query),
    ]);
    res.json({ rows, total });
});
// Persist only approved fields. Never serialize request bodies, credentials or document uploads.
const collections = {
    users: "users",
    agents: "users",
    coupons: "coupons",
    services: "services",
    "review-prices": "reviewplans",
    banners: "banners",
    faqs: "faqs",
    plans: safar.plans,
    education: "educationvideos",
    withdrawals: "withdrawals",
    "agent-requests": "agentrequestenquiries",
    about: "aboutsections",
    drivers: "driverdocuments",
};
const fields = [
    "name",
    "role",
    "reviewPermissions",
    "status",
    "blockedAt",
    "code",
    "commissionAmount",
    "discountPaise",
    "serviceIds",
    "allServices",
    "expiresOn",
    "maxUses",
    "perCustomer",
    "slug",
    "price.amount",
    "costPaise",
    "purchaseCostPaise",
    "badgeRequests",
    "pricePaise",
    "gstPercent",
    "days",
    "price.gstPercent",
    "title",
    "question",
    "answer",
    "isActive",
    "webVisible",
    "mobileVisible",
    "purchaseEnabled",
    "comingSoon",
    "validityDays",
    "active",
    "placement",
    "startsAt",
    "endsAt",
    "cta",
    "link",
    "enabled",
    "followUpStatus",
    "category",
    "order",
    "displayOrder",
    "size",
    "mimeType",
    "description",
    "isPublished",
    "amount",
    "updatedAt",
];
const projection = Object.fromEntries(fields.map((f) => [f, 1]));
async function snapshot(module, id) {
    if (module === "education-categories")
        return { categories: await readEducationCategories() };
    if (!Object.hasOwn(collections, module))
        return null;
    const collection = collections[module];
    if (!collection ||
        (!mongoose.isObjectIdOrHexString(id) && module !== "about"))
        return null;
    const result = await mongoose.connection.collection(collection).findOne(module === "about"
        ? { key: "home" }
        : {
            [module === "drivers" ? "application" : "_id"]: new mongoose.Types.ObjectId(id),
        }, { projection });
    if (!result)
        return null;
    const { _id: _, ...values } = result;
    if (module === "agents") {
        const coupon = await mongoose.connection.collection("coupons").findOne({ agent: result._id }, {
            projection: { _id: 0, code: 1, commissionAmount: 1, status: 1 },
            sort: { createdAt: -1 },
        });
        const location = await mongoose.connection
            .collection("agents")
            .findOne({ user: result._id }, { projection: { _id: 0, state: 1, city: 1 } });
        return { ...values, coupon, ...location };
    }
    return values;
}
export const recordChanges = async (req, res, next) => {
    if (req.path === "/business-rules/preview")
        return next();
    if (!["PUT", "PATCH", "POST", "DELETE"].includes(req.method))
        return next();
    const parts = req.path.toLowerCase().split("/").filter(Boolean);
    if (["access", "safar-suraksha"].includes(parts[0] ?? ""))
        parts.shift();
    const [module = "admin", id, sub] = parts;
    const before = await snapshot(module, id).catch(() => {
        console.error("Admin snapshot unavailable");
        return null;
    });
    const actor = req.user._id, identity = req.user.email;
    const send = res.json.bind(res);
    res.json = (body) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            const target = id ??
                body?.user?._id ??
                body?.agent?._id ??
                body?.coupon?._id ??
                body?.service?._id ??
                body?.banner?._id ??
                body?.plan?._id ??
                body?.faq?._id ??
                body?.video?._id;
            const subjectId = target ? String(target) : undefined;
            const write = async () => {
                const change = res.locals.change ?? {
                    before,
                    after: await snapshot(module, subjectId),
                    target: subjectId,
                    subjectId: mongoose.isObjectIdOrHexString(subjectId)
                        ? subjectId
                        : undefined,
                };
                await Activity.create({
                    emailPending: mailSettings.mode === "disabled" ||
                        res.locals.businessNotice ||
                        module === "enquiries"
                        ? undefined
                        : mailSettings.mode,
                    actor,
                    identity,
                    at: new Date(),
                    module,
                    action: sub ??
                        (module === "users" && req.method === "PATCH"
                            ? req.body.blocked
                                ? "block"
                                : "unblock"
                            : module === "numbers"
                                ? req.body.blocked
                                    ? "blacklist"
                                    : "whitelist"
                                : module === "lawyered"
                                    ? "retry"
                                    : req.method === "POST"
                                        ? "create"
                                        : req.method === "PUT"
                                            ? "update"
                                            : req.method.toLowerCase()),
                    ...change,
                });
            };
            void write()
                .catch(() => console.error("Admin activity could not be written"))
                .finally(() => send(body));
            return res;
        }
        return send(body);
    };
    next();
};
//# sourceMappingURL=accessRoutes.js.map