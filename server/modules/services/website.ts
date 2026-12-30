import { Plan as ReviewPlan, Subscription } from "../reviews/models.js";
import express, { type RequestHandler } from "express";
import { Types, isObjectIdOrHexString as validId } from "mongoose";

import { Activity, Banner, Content } from "../operations/models.js";
import Service, { visible } from "./Service.js";

export const publicWebsite = express.Router(),
  websiteAdmin = express.Router();
const bannerFields =
  "service title image mobileImage link active order placement startsAt endsAt cta updatedAt";
const textFields =
  "service locale instructions terms termsActive promotion features benefits updatedAt";
const scheduled = (now: Date) => ({
  active: true,
  $and: [
    { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
    { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
  ],
});
const locales = ["en", "hi", "hinglish"];
// One immutable document identity across all payment languages. Service
// translations retain the existing unique (service, locale) index.
const paymentKey = {
  _id: new Types.ObjectId("000000000000000000000001"),
  service: null,
  locale: "en",
};
async function paymentRows() {
  const doc = await Content.findOne(paymentKey)
    .select("paymentTranslations termsActive updatedAt")
    .lean();
  if (!doc) return [];
  const translations = doc.paymentTranslations as unknown as
    | Record<string, string>
    | undefined;
  return locales.flatMap((locale) =>
    translations?.[locale]
      ? [
          {
            _id: doc._id,
            service: "payment",
            locale,
            terms: translations[locale],
            termsActive: doc.termsActive,
            updatedAt: (doc as { updatedAt?: Date }).updatedAt,
          },
        ]
      : [],
  );
}
export async function allowPayment(
  res: express.Response,
  identity: { code: string } | { _id: unknown },
  consent: unknown,
) {
  const c = consent as Record<string, unknown> | undefined;
  if (
    c?.accepted === true &&
    typeof c.locale === "string" &&
    locales.includes(c.locale)
  ) {
    const service = await Service.exists({ ...identity, ...visible(true) });
    if (service && String(service._id) === c.serviceId) {
      const [payments, rows] = await Promise.all([
        paymentRows(),
        Content.find({ service: service._id, locale: c.locale })
          .select(textFields)
          .lean(),
      ]);
      const payment = payments.find((p) => p.locale === c.locale),
        row = rows[0] as (typeof rows)[number] & { updatedAt?: Date };
      if (
        rows.length === 1 &&
        row?.terms?.trim() &&
        payment?.terms?.trim() &&
        row.termsActive !== false &&
        payment.termsActive !== false &&
        row.updatedAt &&
        payment.updatedAt &&
        row.updatedAt.toISOString() === c.serviceVersion &&
        payment.updatedAt.toISOString() === c.paymentVersion
      )
        return true;
    }
  }
  res
    .status(403)
    .json({
      message:
        "Payment temporarily unavailable. Refresh and accept both current Terms & Conditions. If unavailable, contact support.",
    });
  return false;
}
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
    content: mobile
      ? [...content, ...(await paymentRows())].map(({ termsActive, ...row }) =>
          termsActive === false ? { ...row, terms: undefined } : row,
        )
      : content.map(({ termsActive, ...row }) => row),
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
    content: [
      ...(await paymentRows()),
      ...(await Content.find({ service: { $ne: null } })
        .select(textFields)
        .sort({ service: 1, locale: 1 })
        .lean()),
    ],
  });
});
websiteAdmin.put("/service-content/:id", async (req, res) => {
  const { id } = req.params;
  const payment = id === "payment";
  const { locale, section, terms, termsActive } = req.body ?? {};
  if (
    (!payment && !validId(id)) ||
    !locales.includes(locale) ||
    (!payment && !(await Service.exists({ _id: id }))) ||
    (termsActive !== undefined && typeof termsActive !== "boolean") ||
    section !== "terms" ||
    !safeText(terms, 30000) ||
    !terms.trim()
  ) {
    res
      .status(400)
      .json({ message: "Check service, language and content lengths." });
    return;
  }
  const filter = payment ? paymentKey : { service: id, locale };
  const fields = {
    ...(payment ? { ["paymentTranslations." + locale]: terms } : { terms }),
    ...(termsActive === undefined ? {} : { termsActive }),
  };
  const previous = await Content.findOne(filter).select(textFields).lean();
  const saved = await Content.findOneAndUpdate(
    filter,
    { $set: fields },
    { upsert: true, returnDocument: "after", runValidators: true },
  )
    .select(textFields)
    .lean();
  const row = payment
    ? (await paymentRows()).find((p) => p.locale === locale)
    : saved;
  if (
    !row ||
    String(row.service) !== String(id) ||
    row.locale !== locale ||
    row.terms !== terms
  ) {
    res.status(500).json({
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
