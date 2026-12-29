import { Plan as ReviewPlan, Subscription } from "../reviews/models.js";
import express, { type RequestHandler } from "express";
import { isObjectIdOrHexString as validId } from "mongoose";

import { Activity, Banner, Content } from "../operations/models.js";
import Service, { visible } from "./Service.js";

export const publicWebsite = express.Router(),
  websiteAdmin = express.Router();
const bannerFields =
  "service title image mobileImage link active order placement startsAt endsAt cta updatedAt";
const textFields =
  "service locale instructions terms promotion features benefits updatedAt";
const scheduled = (now: Date) => ({
  active: true,
  $and: [
    { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
    { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
  ],
});
const locales = ["en", "hi", "hinglish"];
const safeText = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max;
function safeLink(v: string) {
  if (!v) return true;
  if (Array.from(v).some((c) => c.charCodeAt(0) < 32) || /[\\\s]/.test(v))
    return false;
  try {
    const u = new URL(v, "https://wahano.invalid");
    return (
      !u.username &&
      !u.password &&
      ((v.startsWith("/") &&
        !v.startsWith("//") &&
        u.origin === "https://wahano.invalid") ||
        (/^https:\/\//i.test(v) && u.protocol === "https:"))
    );
  } catch {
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
  const b = await Banner.findOne({ _id: id, ...scheduled(new Date()) }).select(
    size === "mobile" ? "+mobileData" : "+desktopData",
  );
  if (
    !b ||
    !(await Service.exists({
      _id: b.service,
      isActive: true,
      $or: [{ webVisible: { $ne: false } }, { mobileVisible: { $ne: false } }],
    }))
  ) {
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
  res.set("Cache-Control", "no-store").json({
    content: await Content.find()
      .select(textFields)
      .sort({ service: 1, locale: 1 })
      .lean(),
  });
});
websiteAdmin.put("/service-content/:id", async (req, res) => {
  const { id } = req.params;
  const { locale, section, terms } = req.body ?? {};
  if (
    !validId(id) ||
    !locales.includes(locale) ||
    !(await Service.exists({ _id: id })) ||
    section !== "terms" ||
    !safeText(terms, 30000)
  ) {
    res
      .status(400)
      .json({ message: "Check service, language and content lengths." });
    return;
  }
  const filter = { service: id, locale };
  const fields = { terms };
  const previous = await Content.findOne(filter).select(textFields).lean();
  const row = await Content.findOneAndUpdate(
    filter,
    { $set: fields },
    { upsert: true, returnDocument: "after", runValidators: true },
  )
    .select(textFields)
    .lean();
  if (
    !row ||
    String(row.service) !== String(id) ||
    row.locale !== locale ||
    row.terms !== terms
  ) {
    res
      .status(500)
      .json({
        message: "Unable to confirm the saved terms. Refresh before retrying.",
      });
    return;
  }
  res.locals.change = {
    subjectId: row._id,
    target: id + " · " + locale + " · " + section,
    before: { updatedAt: (previous as { updatedAt?: Date } | null)?.updatedAt },
    after: { updatedAt: (row as { updatedAt?: Date }).updatedAt },
  };
  res.json({ content: row });
});

// Review pricing has its own durations. A Safar purchase is never a recurring tier.
websiteAdmin.get("/review-prices", async (_req, res) => {
  const review = await Service.findOne({ code: "REVIEW_RATING" });
  const plans = review
    ? await ReviewPlan.find({ service: review._id }).sort({ days: 1 })
    : [];
  res.json({
    plans,
    available: Boolean(
      review?.isActive && review.purchaseEnabled && !review.comingSoon,
    ),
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
function listOk(v: unknown) {
  return (
    v === undefined ||
    (Array.isArray(v) &&
      v.length <= 30 &&
      v.every((x) => typeof x === "string" && x.trim() && x.length <= 250))
  );
}
const savePrice: RequestHandler = async (req, res) => {
  const { name, days, pricePaise, costPaise, gstPercent, active } =
    req.body ?? {};
  const service = await Service.findOne({ code: "REVIEW_RATING" });
  if (
    !service ||
    !listOk(req.body?.features) ||
    !listOk(req.body?.benefits) ||
    !safeText(name, 120) ||
    !name.trim() ||
    !Number.isSafeInteger(days) ||
    days < 1 ||
    days > 36500 ||
    ![pricePaise, costPaise].every(
      (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1000000000,
    ) ||
    !Number.isFinite(gstPercent) ||
    gstPercent < 0 ||
    gstPercent > 100 ||
    typeof active !== "boolean"
  ) {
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
  if (
    id &&
    (typeof req.body.updatedAt !== "string" ||
      row.get("updatedAt")?.toISOString() !== req.body.updatedAt)
  ) {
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
    await Subscription.updateMany(
      { plan: row._id, terms: { $exists: false } },
      { $set: { terms: terms() } },
    );
  row.set({
    features: req.body.features?.map((x: string) => x.trim()) ?? row.features,
    benefits: req.body.benefits?.map((x: string) => x.trim()) ?? row.benefits,
    name: name.trim(),
    days,
    pricePaise,
    costPaise,
    gstPercent,
    active,
  });
  if (id) row.$where = { updatedAt: new Date(req.body.updatedAt) };
  try {
    await row.save();
  } catch (error) {
    if (error instanceof Error && error.name === "DocumentNotFoundError") {
      res
        .status(409)
        .json({
          message: "Plan changed. Reopen it to review the latest price.",
        });
      return;
    }
    throw error;
  }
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
