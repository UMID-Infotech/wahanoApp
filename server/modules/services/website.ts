import { matchesCommercial, reviewCommercial } from "./publicOffers.js";
import { Plan as ReviewPlan, Subscription } from "../reviews/models.js";
import express, { type RequestHandler } from "express";
import mongoose, { isObjectIdOrHexString as validId } from "mongoose";

import {
  Activity,
  Banner,
  Content,
  GlobalTerms,
  latestTerms,
} from "../operations/models.js";
import Service, { visible } from "./Service.js";

export const publicWebsite = express.Router(),
  websiteAdmin = express.Router();
const bannerFields =
  "service title image mobileImage link active order placement startsAt endsAt cta updatedAt";
const textFields =
  "service locale instructions promotion features benefits updatedAt";
const scheduled = (now: Date) => ({
  active: true,
  $and: [
    { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
    { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
  ],
});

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
// Optional presentation content. Never automatically create a default document.
type Text = { en: string; hi: string; hinglish: string };
type Benefit = { icon: string; title: Text; description: Text };
type Sections = {
  footerDescription: Text;
  callbackTitle: Text;
  callbackDescription: Text;
  callbackEyebrow: Text;
  benefits: Benefit[];
};
const sectionStore = () =>
  mongoose.connection.collection<{ _id: string; sections: Sections }>(
    "websiteSectionSettings",
  );
const sectionKey = { _id: "home" };
const sectionText = (value: unknown): value is Text => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const fields = value as Record<string, unknown>;
  return ["en", "hi", "hinglish"].every(
    (k) => typeof fields[k] === "string" && fields[k].length <= 1000,
  );
};
const readSections: RequestHandler = async (_req, res) => {
  res.set("Cache-Control", "no-store").json({
    sections: (await sectionStore().findOne(sectionKey))?.sections ?? null,
  });
};
publicWebsite.get("/sections", readSections);
websiteAdmin.get("/website-sections", readSections);
websiteAdmin.put("/website-sections", async (req, res) => {
  if (req.user?.role !== "admin") {
    res.sendStatus(403);
    return;
  }
  const raw = req.body?.sections;
  if (
    !raw ||
    ![
      "footerDescription",
      "callbackTitle",
      "callbackDescription",
      "callbackEyebrow",
    ].every((k) => sectionText(raw[k])) ||
    !Array.isArray(raw.benefits) ||
    raw.benefits.length > 8 ||
    !raw.benefits.every(
      (b: Benefit) =>
        b &&
        ["shield", "medical", "family", "digital"].includes(b.icon) &&
        sectionText(b.title) &&
        sectionText(b.description) &&
        b.title.en.trim(),
    )
  ) {
    res
      .status(400)
      .json({ message: "Check the website text and benefit fields." });
    return;
  }
  const text = (v: Text): Text => ({
    en: v.en.trim(),
    hi: v.hi.trim(),
    hinglish: v.hinglish.trim(),
  });
  const sections: Sections = {
    footerDescription: text(raw.footerDescription),
    callbackTitle: text(raw.callbackTitle),
    callbackDescription: text(raw.callbackDescription),
    callbackEyebrow: text(raw.callbackEyebrow),
    benefits: raw.benefits.map((b: Benefit) => ({
      icon: b.icon,
      title: text(b.title),
      description: text(b.description),
    })),
  };
  await sectionStore().updateOne(
    sectionKey,
    { $set: { sections } },
    { upsert: true },
  );
  res.json({ sections });
});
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
publicWebsite.get("/terms", async (_req, res) => {
  const latest = await latestTerms();
  const current = latest
    ? {
        ...latest,
        serviceTerms: latest.serviceTerms?.filter(
          (t) => t.active && t.en?.trim(),
        ),
      }
    : null;
  res.set("Cache-Control", "no-store").json({ current });
});
websiteAdmin.get("/global-terms", async (req, res) => {
  const before = Number(req.query.before);
  const history = await GlobalTerms.find(
    Number.isSafeInteger(before) && before > 0 ? { _id: { $lt: before } } : {},
  )
    .select("-publishedBy")
    .sort({ _id: -1 })
    .limit(10)
    .lean();
  res.set("Cache-Control", "private, no-store").json({ history });
});
websiteAdmin.put("/global-terms", async (req, res) => {
  const { baseVersion, en, hi, hinglish } = req.body ?? {};
  if (
    !Number.isSafeInteger(baseVersion) ||
    baseVersion < 0 ||
    ![en, hi, hinglish].every((x) => safeText(x, 30000)) ||
    !en.trim()
  ) {
    res.status(400).json({
      message:
        "Enter English terms and keep each language within 30,000 characters.",
    });
    return;
  }
  const previous = await latestTerms();
  const conflict = () =>
    res.status(409).json({
      message: "Terms have changed. Reload the latest version before editing.",
    });
  if ((previous?._id ?? 0) !== baseVersion) {
    conflict();
    return;
  }
  const { serviceId, active } = req.body;
  const serviceTerms = (previous?.serviceTerms ?? []).map(
    ({ serviceId, code, name, active, en, hi, hinglish }) => ({
      serviceId,
      code,
      name,
      active,
      en,
      hi,
      hinglish,
    }),
  );
  const updated = { en: en.trim(), hi: hi.trim(), hinglish: hinglish.trim() };
  if (serviceId !== undefined) {
    if (
      !previous ||
      typeof serviceId !== "string" ||
      !validId(serviceId) ||
      typeof active !== "boolean"
    ) {
      res.status(400).json({
        message: "Publish payment terms first and select a valid service.",
      });
      return;
    }
    const service = await Service.findById(serviceId)
      .select("code name")
      .lean();
    if (!service) {
      res.status(404).json({ message: "Service not found." });
      return;
    }
    const id = String(service._id);
    const old = serviceTerms.find((t) => t.serviceId === id);
    if (
      old &&
      old.active === active &&
      old.en === updated.en &&
      old.hi === updated.hi &&
      old.hinglish === updated.hinglish
    ) {
      res.status(400).json({ message: "No changes to publish." });
      return;
    }
    const next = {
      serviceId: id,
      name: service.name,
      code: service.code,
      active,
      ...updated,
    };
    if (old) Object.assign(old, next);
    else serviceTerms.push(next);
  }
  const text =
    serviceId !== undefined && previous
      ? { en: previous.en, hi: previous.hi, hinglish: previous.hinglish }
      : updated;
  if (
    serviceId === undefined &&
    previous &&
    previous.en === text.en &&
    previous.hi === text.hi &&
    previous.hinglish === text.hinglish
  ) {
    res.status(400).json({ message: "No changes to publish." });
    return;
  }
  const version = baseVersion + 1;
  try {
    const row = await GlobalTerms.create({
      ...text,
      serviceTerms,
      _id: version,
      publishedBy: req.user!._id,
    });
    res.locals.change = {
      target: serviceId
        ? "Service terms " + serviceId
        : "Global Terms & Conditions",
      before: { version: baseVersion },
      after: { version },
    };
    res.status(201).json({
      current: {
        ...text,
        serviceTerms,
        _id: version,
        publishedAt: row.publishedAt,
      },
    });
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      conflict();
      return;
    }
    throw e;
  }
});
websiteAdmin.get("/review-prices", async (_req, res) => {
  const review = await Service.findOne({ code: "REVIEW_RATING" }).select(
    "+costPaise",
  );
  const plans = review
    ? await ReviewPlan.find({ service: review._id }).sort({ days: 1 })
    : [];
  res.json({
    plans: review?.commercePlanId
      ? plans
          .filter((p) => matchesCommercial(review, p._id))
          .map((p) => ({
            ...reviewCommercial(review, p.toObject()),
            costPaise: review.costPaise,
            updatedAt: review.updatedAt,
          }))
      : plans,
    catalogueManaged: !!review?.commercePlanId,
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
  const service = await Service.findOne({ code: "REVIEW_RATING" }).select(
    "+costPaise",
  );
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
  // Pricing-only staff retain their existing permission, but write the master
  // record rather than a second source of commercial terms.
  if (service.commercePlanId) {
    if (
      String(service.commercePlanId) !== id ||
      req.body.updatedAt !== service.updatedAt.toISOString()
    ) {
      res.status(409).json({
        message:
          "Reload the linked service pricing. Additional plans cannot be created here.",
      });
      return;
    }
    const plan = await ReviewPlan.findOne({ _id: id, service: service._id });
    if (
      !plan ||
      name.trim() !== plan.name ||
      active !== plan.active ||
      (req.body.features !== undefined &&
        JSON.stringify(req.body.features.map((v: string) => v.trim())) !==
          JSON.stringify(plan.features)) ||
      (req.body.benefits !== undefined &&
        JSON.stringify(req.body.benefits.map((v: string) => v.trim())) !==
          JSON.stringify(plan.benefits))
    ) {
      res
        .status(409)
        .json({ message: "Only service pricing may be edited here." });
      return;
    }
    const updated = await Service.findOneAndUpdate(
      {
        _id: service._id,
        updatedAt: service.updatedAt,
        archived: { $ne: true },
        commercePlanId: plan._id,
      },
      { $set: { pricePaise, costPaise, gstPercent, validityDays: days } },
      { returnDocument: "after", runValidators: true },
    ).select("+costPaise");
    if (!updated) {
      res
        .status(409)
        .json({ message: "Service changed. Reload before saving." });
      return;
    }
    const before = {
      ...reviewCommercial(service, plan.toObject()),
      costPaise: service.costPaise,
    };
    const after = {
      ...reviewCommercial(updated, plan.toObject()),
      costPaise: updated.costPaise,
      updatedAt: updated.updatedAt,
    };
    res.locals.change = {
      before,
      after,
      subjectId: plan._id,
      target: plan.name,
    };
    res.json({ plan: after });
    return;
  }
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
      res.status(409).json({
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
