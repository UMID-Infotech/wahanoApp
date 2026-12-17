import { Plan as ReviewPlan, Subscription } from "../reviews/models.js";
import express from "express";
import { isObjectIdOrHexString as validId } from "mongoose";
import { uploadPlanImages } from "../../middleware/planUploadMiddleware.js";
import { Activity, Banner, Content } from "../operations/models.js";
import Service, { visible } from "./Service.js";
export const publicWebsite = express.Router(), websiteAdmin = express.Router();
const bannerFields = "service title image mobileImage link active order placement startsAt endsAt cta updatedAt";
const textFields = "service locale instructions terms promotion features benefits updatedAt";
const scheduled = (now) => ({
    active: true,
    $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
    ],
});
const locales = ["en", "hi", "hinglish"];
const safeText = (v, max) => typeof v === "string" && v.length <= max;
function safeLink(v) {
    if (!v)
        return true;
    if (Array.from(v).some((c) => c.charCodeAt(0) < 32) || /[\\\s]/.test(v))
        return false;
    try {
        const u = new URL(v, "https://wahano.invalid");
        return (!u.username &&
            !u.password &&
            ((v.startsWith("/") &&
                !v.startsWith("//") &&
                u.origin === "https://wahano.invalid") ||
                (/^https:\/\//i.test(v) && u.protocol === "https:")));
    }
    catch {
        return false;
    }
}
publicWebsite.get("/", async (req, res) => {
    const mobile = req.query["channel"] === "mobile";
    const services = await Service.find(visible(mobile))
        .sort({ displayOrder: 1 })
        .lean();
    const ids = services.map((s) => s._id);
    const [banners, content] = await Promise.all([
        Banner.find({ ...scheduled(new Date()), service: { $in: ids } })
            .select(bannerFields)
            .sort({ order: 1, _id: 1 })
            .lean(),
        Content.find({ service: { $in: ids } })
            .select(textFields)
            .lean(),
    ]);
    res.set("Cache-Control", "no-store").json({
        services,
        banners: banners.filter((b) => safeLink(b.link ?? "")),
        content,
    });
});
publicWebsite.get("/media/:id/:size", async (req, res) => {
    const { id, size } = req.params;
    if (!validId(id) || !["desktop", "mobile"].includes(size)) {
        res.sendStatus(404);
        return;
    }
    const b = await Banner.findOne({ _id: id, ...scheduled(new Date()) }).select(size === "mobile" ? "+mobileData" : "+desktopData");
    if (!b ||
        !(await Service.exists({
            _id: b.service,
            isActive: true,
            $or: [{ webVisible: { $ne: false } }, { mobileVisible: { $ne: false } }],
        }))) {
        res.sendStatus(404);
        return;
    }
    const data = size === "mobile" ? b.mobileData : b.desktopData;
    const mime = size === "mobile" ? b.mobileType : b.desktopType;
    if (!data || !mime) {
        res.sendStatus(404);
        return;
    }
    res
        .set("X-Content-Type-Options", "nosniff")
        .set("Cache-Control", "no-cache")
        .type(mime)
        .send(data);
});
websiteAdmin.get("/service-content", async (_req, res) => {
    res.json({ content: await Content.find().select(textFields).lean() });
});
websiteAdmin.put("/service-content/:id", async (req, res) => {
    const { id } = req.params;
    const { locale, section, instructions, terms, promotion, features, benefits, } = req.body ?? {};
    const list = (v) => Array.isArray(v) && v.length <= 50 && v.every((i) => safeText(i, 300));
    if (!validId(id) ||
        !locales.includes(locale) ||
        !(await Service.exists({ _id: id })) ||
        !(section === "terms"
            ? safeText(terms, 30000)
            : section === "instructions" &&
                safeText(instructions, 10000) &&
                safeText(promotion, 2000) &&
                list(features) &&
                list(benefits))) {
        res
            .status(400)
            .json({ message: "Check service, language and content lengths." });
        return;
    }
    const filter = { service: id, locale };
    const fields = section === "terms"
        ? { terms }
        : { instructions, promotion, features, benefits };
    const previous = await Content.findOne(filter).select(textFields).lean();
    const row = await Content.findOneAndUpdate(filter, { $set: fields }, { upsert: true, returnDocument: "after", runValidators: true })
        .select(textFields)
        .lean();
    res.locals.change = {
        subjectId: row._id,
        target: id + " · " + locale + " · " + section,
        before: { updatedAt: previous?.updatedAt },
        after: { updatedAt: row.updatedAt },
    };
    res.json({ content: row });
});
websiteAdmin.get("/banners", async (_req, res) => {
    res.json({
        banners: await Banner.find()
            .select(bannerFields)
            .sort({ order: 1, _id: 1 })
            .lean(),
    });
});
websiteAdmin.get("/banners/:id/:size", async (req, res) => {
    const { id, size } = req.params;
    const b = validId(id)
        ? await Banner.findById(id).select(size === "mobile" ? "+mobileData" : "+desktopData")
        : null;
    const data = size === "mobile" ? b?.mobileData : b?.desktopData;
    const mime = size === "mobile" ? b?.mobileType : b?.desktopType;
    if (!data || !mime) {
        res.sendStatus(404);
        return;
    }
    res
        .set("X-Content-Type-Options", "nosniff")
        .set("Cache-Control", "private, no-store")
        .type(mime)
        .send(data);
});
function imageType(bytes) {
    if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
        return "image/png";
    if (bytes.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex")))
        return "image/jpeg";
    if (bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP")
        return "image/webp";
    return "";
}
const saveBanner = async (req, res) => {
    const id = req.params["id"];
    const b = id
        ? validId(id)
            ? await Banner.findById(id)
            : null
        : new Banner();
    if (!b) {
        res.status(404).json({ message: "Banner not found." });
        return;
    }
    const { service, title, link = "", cta, placement, active, order, startsAt, endsAt, } = req.body ?? {};
    const start = startsAt ? new Date(startsAt) : null, end = endsAt ? new Date(endsAt) : null;
    if (!validId(service) ||
        !(await Service.exists({ _id: service })) ||
        !safeText(title, 140) ||
        !title.trim() ||
        !safeText(cta, 40) ||
        !cta.trim() ||
        !safeText(link, 1500) ||
        !safeLink(link) ||
        !["home", "service"].includes(placement) ||
        !["true", "false"].includes(active) ||
        !/^\d{1,6}$/.test(order) ||
        (start && !Number.isFinite(+start)) ||
        (end && !Number.isFinite(+end)) ||
        (start && end && start >= end)) {
        res.status(400).json({
            message: "Check service, title, CTA, URL, order and schedule. End must follow start.",
        });
        return;
    }
    const files = req.files;
    for (const [key, size] of [
        ["cardImage", "desktop"],
        ["heroImage", "mobile"],
    ]) {
        const file = files?.[key]?.[0];
        if (!file)
            continue;
        if (imageType(file.buffer) !== file.mimetype) {
            res.status(400).json({ message: "Choose a valid PNG, JPG or WebP." });
            return;
        }
        b.set(size + "Data", file.buffer);
        b.set(size + "Type", file.mimetype);
        b.set(size === "desktop" ? "image" : "mobileImage", "/api/website/media/" + b._id + "/" + size);
    }
    if (!b.image) {
        res.status(400).json({ message: "Upload a desktop image." });
        return;
    }
    b.set({
        service,
        title: title.trim(),
        cta: cta.trim(),
        link,
        placement,
        active: active === "true",
        order: Number(order),
        startsAt: start,
        endsAt: end,
    });
    await b.save();
    res
        .status(id ? 200 : 201)
        .json({ banner: await Banner.findById(b._id).select(bannerFields).lean() });
};
websiteAdmin.post("/banners", uploadPlanImages, saveBanner);
websiteAdmin.put("/banners/:id", uploadPlanImages, saveBanner);
websiteAdmin.delete("/banners/:id", async (req, res) => {
    const { id } = req.params;
    if (!validId(id) || !(await Banner.deleteOne({ _id: id })).deletedCount) {
        res.status(404).json({ message: "Banner not found." });
        return;
    }
    res.json({ success: true });
});
// Review pricing has its own durations. A Safar purchase is never a recurring tier.
websiteAdmin.get("/review-prices", async (_req, res) => {
    const review = await Service.findOne({ code: "REVIEW_RATING" });
    const plans = review
        ? await ReviewPlan.find({ service: review._id }).sort({ days: 1 })
        : [];
    res.json({
        plans,
        available: Boolean(review?.isActive && review.purchaseEnabled && !review.comingSoon),
    });
});
websiteAdmin.get("/review-prices/:id/history", async (req, res) => {
    if (!validId(req.params.id)) {
        res.sendStatus(400);
        return;
    }
    const history = await Activity.find({
        module: "review-prices",
        subjectId: req.params.id,
    })
        .sort({ at: -1 })
        .limit(50)
        .select("action at identity before after")
        .lean();
    res.json({ history });
});
function listOk(v) {
    return (v === undefined ||
        (Array.isArray(v) &&
            v.length <= 30 &&
            v.every((x) => typeof x === "string" && x.trim() && x.length <= 250)));
}
const savePrice = async (req, res) => {
    const { name, days, pricePaise, costPaise, gstPercent, active } = req.body ?? {};
    const service = await Service.findOne({ code: "REVIEW_RATING" });
    if (!service ||
        !listOk(req.body?.features) ||
        !listOk(req.body?.benefits) ||
        !safeText(name, 120) ||
        !name.trim() ||
        !Number.isSafeInteger(days) ||
        days < 1 ||
        days > 36500 ||
        ![pricePaise, costPaise].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 1000000000) ||
        !Number.isFinite(gstPercent) ||
        gstPercent < 0 ||
        gstPercent > 100 ||
        typeof active !== "boolean") {
        res
            .status(400)
            .json({ message: "Check the name, validity, GST and amounts." });
        return;
    }
    const id = req.params["id"];
    const row = id
        ? validId(id)
            ? await ReviewPlan.findOne({ _id: id, service: service._id })
            : null
        : new ReviewPlan({ service: service._id });
    if (!row) {
        res.status(404).json({ message: "Plan not found." });
        return;
    }
    if (id &&
        req.body.updatedAt !== undefined &&
        row.get("updatedAt")?.toISOString() !== req.body.updatedAt) {
        res
            .status(409)
            .json({ message: "Plan changed. Reopen it to review the latest price." });
        return;
    }
    const terms = () => ({
        name: row.name,
        days: row.days,
        pricePaise: row.pricePaise,
        costPaise: row.costPaise,
        gstPercent: row.gstPercent,
        features: [...row.features],
        benefits: [...row.benefits],
    });
    const before = id ? { ...terms(), active: row.active } : null;
    if (id)
        await Subscription.updateMany({ plan: row._id, terms: { $exists: false } }, { $set: { terms: terms() } });
    row.set({
        features: req.body.features?.map((x) => x.trim()) ?? row.features,
        benefits: req.body.benefits?.map((x) => x.trim()) ?? row.benefits,
        name: name.trim(),
        days,
        pricePaise,
        costPaise,
        gstPercent,
        active,
    });
    await row.save();
    res.locals.change = {
        before,
        after: { ...terms(), active: row.active },
        subjectId: row._id,
        target: row.name,
    };
    res.status(id ? 200 : 201).json({ plan: row });
};
websiteAdmin.post("/review-prices", savePrice);
websiteAdmin.put("/review-prices/:id", savePrice);
//# sourceMappingURL=website.js.map