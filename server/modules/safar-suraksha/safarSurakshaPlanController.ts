import {
  mappedProduct,
  productId,
} from "../../integrations/lawyered/planMapping.js";
import { env } from "../../config/env.js";
import { integration } from "../finance/paymentController.js";
import {
  matchesCommercial,
  safarCommercial,
} from "../services/publicOffers.js";
import Service from "../services/Service.js";
import { mediaKeys, safarOnly, youtubeLink } from "./planContent.js";
import { safarAvailability } from "../services/Service.js";
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import SafarSurakshaPlan, {
  isPlanIcon,
  validIcon,
  PLAN_LIMITS,
  PLAN_SLUG_PATTERN,
  PLAN_STATUSES,
  RESERVED_PLAN_SLUGS,
  calculateTotalWithGst,
  type ILocalizedText,
  type IPlanBenefit,
  type IPlanHighlight,
  type PlanStatus,
} from "./SafarSurakshaPlan.js";
import {
  ImageKitConfigError,
  deleteImage,
  isImageKitConfigured,
} from "../../integrations/imagekit/imagekitService.js";

class ValidationError extends Error {}

interface UploadedFile {
  url: string;
  fileId: string;
}
const slugify = (text: string, maxLength = 60): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");

const generateUniqueSlug = async (name: string): Promise<string> => {
  const base = slugify(name) || "plan";
  let candidate = RESERVED_PLAN_SLUGS.includes(base) ? `${base}-plan` : base;
  let counter = 2;

  while (await SafarSurakshaPlan.exists({ slug: candidate })) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

// Reads the GST percentage (0-100). A blank value means "no GST" (0).
const readGstPercent = (value: unknown): number => {
  if (value === undefined || value === null || value === "") return 0;

  const gstPercent = Number(value);

  if (
    !Number.isFinite(gstPercent) ||
    gstPercent < PLAN_LIMITS.GST_MIN ||
    gstPercent > PLAN_LIMITS.GST_MAX
  ) {
    throw new ValidationError(
      `GST must be a number between ${PLAN_LIMITS.GST_MIN} and ${PLAN_LIMITS.GST_MAX}.`,
    );
  }

  return gstPercent;
};

// Reads { hinglish, hi, en } and makes sure all three are filled in.
const readLocalized = (
  value: unknown,
  label: string,
  max: number,
): ILocalizedText => {
  const record = asRecord(value);

  const result: ILocalizedText = {
    hinglish: readString(record["hinglish"]),
    hi: readString(record["hi"]),
    en: readString(record["en"]),
  };

  const languages: Array<[keyof ILocalizedText, string]> = [
    ["hinglish", "Hinglish"],
    ["hi", "Hindi"],
    ["en", "English"],
  ];

  for (const [key, languageName] of languages) {
    if (!result[key]) {
      throw new ValidationError(`${label} (${languageName}) is required.`);
    }

    if (result[key].length > max) {
      throw new ValidationError(
        `${label} (${languageName}) must be ${max} characters or less.`,
      );
    }
  }

  return result;
};

// Only ImageKit metadata verified by middleware, never URLs supplied by callers.
const readUploadedFiles = (req: Parameters<RequestHandler>[0]) => {
  const first = (key: string) =>
    (req as { verifiedPlanImages?: Record<string, UploadedFile> })
      .verifiedPlanImages?.[key];
  return {
    cardImage: first("cardImage"),
    heroImage: first("heroImage"),
    first,
  };
};

type ExistingPlan = import("./SafarSurakshaPlan.js").SafarSurakshaPlanDocument;

function adminPlan(plan: ExistingPlan) {
  const dto = plan.toJSON();
  if ((plan.serviceCode ?? "SAFAR_SURAKSHA") !== "SAFAR_SURAKSHA") return dto;
  return {
    ...dto,
    providerPlanId:
      mappedProduct(plan.slug, plan.providerPlanId, env.LAWYERED_PLAN_MAP) ??
      undefined,
  };
}
async function contentFields(
  body: Record<string, unknown>,
  old?: ExistingPlan,
) {
  const id = body["serviceId"];
  if (
    id !== undefined &&
    (typeof id !== "string" || !mongoose.isObjectIdOrHexString(id))
  )
    throw new ValidationError("Invalid service.");
  const service = await Service.findOne(
    id ? { _id: id } : { code: "SAFAR_SURAKSHA" },
  );
  if (
    !service ||
    (old &&
      (old.serviceId
        ? String(old.serviceId) !== String(service._id)
        : service.code !== (old.serviceCode ?? "SAFAR_SURAKSHA")))
  )
    throw new ValidationError("Select the original service.");
  const raw = asRecord(body["longDescription"]);
  const content: Record<string, unknown> = {};
  for (const locale of ["hi", "en", "hinglish"]) {
    if (raw[locale] !== undefined) {
      if (typeof raw[locale] !== "string" || raw[locale].length > 10000)
        throw new ValidationError("Invalid long description.");
      content["longDescription." + locale] = raw[locale].trim();
    }
  }
  const rawId = body["providerPlanId"];
  if (service.code === "SAFAR_SURAKSHA") {
    if (integration(service) !== "lawyered")
      throw new ValidationError("Check the Safar service configuration.");
    const id =
      rawId === undefined && old
        ? mappedProduct(old.slug, old.providerPlanId, env.LAWYERED_PLAN_MAP)
        : productId(rawId);
    if (!id)
      throw new ValidationError("Enter a positive integer Lawyered Plan ID.");
    content["providerPlanId"] = id;
  } else if (rawId !== undefined)
    throw new ValidationError(
      "Lawyered Plan ID is only valid for Safar Suraksha.",
    );
  return { service, content };
}

async function extraMedia(
  req: Parameters<RequestHandler>[0],
  upload: (
    file: UploadedFile,
    label: string,
  ) => Promise<{ url: string; fileId: string }>,
  old?: ExistingPlan,
  replaced: string[] = [],
) {
  const first = readUploadedFiles(req).first;
  const body = asRecord(JSON.parse(readString(req.body.data)));
  const changes: Record<string, string> = {};
  for (const key of ["webVideo", "mobileVideo"] as const) {
    if (body[key] === undefined) continue;
    const link = youtubeLink(body[key]);
    if (link === null)
      throw new ValidationError("Enter a valid HTTPS YouTube video link.");
    changes["media." + key] = link;
  }
  for (const key of mediaKeys) {
    const file = first(key);
    if (!file) continue;
    const saved = await upload(file, key);
    changes["media." + key] = saved.url;
    changes["mediaIds." + key] = saved.fileId;
    const previous = old?.mediaIds?.[key];
    if (previous) replaced.push(previous);
  }
  return changes;
}

const readHighlights = (value: unknown): IPlanHighlight[] => {
  if (!Array.isArray(value)) {
    throw new ValidationError("Please add at least one highlight.");
  }

  if (value.length < PLAN_LIMITS.HIGHLIGHTS_MIN)
    throw new ValidationError("Add at least one highlight.");
  if (
    value.filter((item) => asRecord(item)["showOnBanner"] === true).length > 4
  )
    throw new ValidationError("Choose up to four banner highlights.");
  return value.map((item, index) => {
    const record = asRecord(item);
    const icon = readString(record["icon"]);

    if (!isPlanIcon(icon)) {
      throw new ValidationError(
        `Highlight ${index + 1}: please choose a valid icon.`,
      );
    }

    return {
      showOnBanner: record["showOnBanner"] === true,
      icon,
      text: readLocalized(
        record["text"],
        `Highlight ${index + 1}`,
        PLAN_LIMITS.HIGHLIGHT_TEXT_MAX,
      ),
    };
  });
};

const readBenefits = (value: unknown): IPlanBenefit[] => {
  if (value === undefined || value === null) return [];

  if (!Array.isArray(value)) {
    throw new ValidationError("Invalid benefits.");
  }

  const usedIds = new Set<string>();

  return value.map((item, index) => {
    const record = asRecord(item);
    const title = readLocalized(
      record["title"],
      `Benefit ${index + 1}`,
      PLAN_LIMITS.BENEFIT_TITLE_MAX,
    );

    // Benefit id comes from the English title; made unique inside this plan
    const base = slugify(title.en) || `benefit-${index + 1}`;
    let id = base;
    let counter = 2;

    while (usedIds.has(id)) {
      id = `${base}-${counter}`;
      counter += 1;
    }

    usedIds.add(id);

    const icon = record["icon"];
    if (icon === undefined || icon === "" || icon === null)
      return { id, title };
    if (typeof icon !== "string" || !validIcon(icon.trim())) {
      throw new ValidationError(
        `Benefit ${index + 1}: please use a valid HTTPS icon URL.`,
      );
    }
    return { id, title, icon: icon.trim() };
  });
};

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

// GET /api/safar-suraksha/plans   (public — only "active" plans, featured first)
export const getPublicSafarSurakshaPlans: RequestHandler = async (req, res) => {
  try {
    const availability = await safarAvailability(
      req.query.channel === "mobile",
    );
    if (!availability) {
      res.json({ success: true, plans: [] });
      return;
    }
    const plans = await SafarSurakshaPlan.find({
      ...safarOnly,
      status: "active",
    })
      .select("-price.period")
      .sort({
        featured: -1,
        createdAt: 1,
      });

    res.status(200).json({
      success: true,
      plans: plans
        .filter((plan) => matchesCommercial(availability, plan._id))
        .map((plan) => ({
          ...safarCommercial(availability, plan.toJSON()),
          comingSoon: availability.comingSoon,
          purchaseEnabled: availability.purchaseEnabled,
        })),
    });
  } catch (error) {
    console.error("Get Safar Suraksha plans error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/safar-suraksha/plans/:slug   (public — plan detail page)
export const getSafarSurakshaPlanBySlug: RequestHandler = async (req, res) => {
  try {
    const slug = readString(req.params["slug"]).toLowerCase();

    const availability = await safarAvailability();
    const plan =
      availability && slug
        ? await SafarSurakshaPlan.findOne({
            ...safarOnly,
            slug,
            status: "active",
          }).select("-price.period")
        : null;

    if (!plan || !availability || !matchesCommercial(availability, plan._id)) {
      res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      plan: {
        ...safarCommercial(availability!, plan.toJSON()),
        comingSoon: availability!.comingSoon,
        purchaseEnabled: availability!.purchaseEnabled,
      },
    });
  } catch (error) {
    console.error("Get Safar Suraksha plan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

// GET /api/admin/safar-suraksha/plans   (admin — all plans, including inactive)
export const getAdminSafarSurakshaPlans: RequestHandler = async (_req, res) => {
  try {
    const plans = await SafarSurakshaPlan.find()
      .select("+purchaseCostPaise +providerPlanId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      plans: plans.map(adminPlan),
    });
  } catch (error) {
    console.error("Get admin Safar Suraksha plans error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// POST /api/admin/safar-suraksha/plans
// JSON plan fields and verified ImageKit references.
export const createSafarSurakshaPlan: RequestHandler = async (req, res) => {
  const uploadedFileIds: string[] = [];

  try {
    // ---- 1. Read + validate the text fields ----
    let body: Record<string, unknown>;

    try {
      body = asRecord(
        JSON.parse(readString((req.body as Record<string, unknown>)?.["data"])),
      );
    } catch {
      throw new ValidationError("Invalid form data.");
    }

    const extra = await contentFields(body);
    const providerName = readString(asRecord(body["provider"])["name"]);

    if (!providerName || providerName.length > PLAN_LIMITS.PROVIDER_MAX) {
      throw new ValidationError(
        `Provider name is required (max ${PLAN_LIMITS.PROVIDER_MAX} characters).`,
      );
    }

    const name = readLocalized(body["name"], "Name", PLAN_LIMITS.NAME_MAX);
    const tagline = readLocalized(
      body["tagline"],
      "Tagline",
      PLAN_LIMITS.TAGLINE_MAX,
    );
    const audience = readLocalized(
      body["audience"],
      "Audience",
      PLAN_LIMITS.AUDIENCE_MAX,
    );
    const summary = readLocalized(
      body["summary"],
      "Summary",
      PLAN_LIMITS.SUMMARY_MAX,
    );

    const status = readString(body["status"]) || "active";

    if (!(PLAN_STATUSES as readonly string[]).includes(status)) {
      throw new ValidationError("Please choose a valid status.");
    }

    const featured = body["featured"] === true;

    const priceRecord = asRecord(body["price"]);
    const amount = Number(priceRecord["amount"]);
    const cost = body["purchaseCostPaise"],
      days = body["validityDays"];
    if (
      cost === undefined ||
      typeof cost !== "number" ||
      !Number.isSafeInteger(cost) ||
      cost < 0 ||
      cost > PLAN_LIMITS.PRICE_MAX * 100
    )
      throw new ValidationError("Invalid purchase cost.");
    if (
      typeof days !== "number" ||
      !Number.isSafeInteger(days) ||
      days < 1 ||
      days > 36500
    )
      throw new ValidationError("Validity must be 1–36500 days.");

    if (
      priceRecord["amount"] === "" ||
      priceRecord["amount"] === null ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > PLAN_LIMITS.PRICE_MAX
    ) {
      throw new ValidationError("Please enter a valid price.");
    }

    const gstPercent = readGstPercent(priceRecord["gstPercent"]);

    const highlights = readHighlights(body["highlights"]);
    const benefits = readBenefits(body["benefits"]);

    const ctaRecord = asRecord(body["ctas"]);
    const exploreLabel = readLocalized(
      asRecord(ctaRecord["explore"])["label"],
      "Explore button label",
      PLAN_LIMITS.CTA_LABEL_MAX,
    );
    const purchaseLabel = readLocalized(
      asRecord(ctaRecord["purchase"])["label"],
      "Purchase button label",
      PLAN_LIMITS.CTA_LABEL_MAX,
    );

    const providedSlug = readString(body["slug"]).toLowerCase();

    if (providedSlug) {
      if (
        providedSlug.length > PLAN_LIMITS.SLUG_MAX ||
        !PLAN_SLUG_PATTERN.test(providedSlug)
      ) {
        throw new ValidationError(
          "Slug may only contain lowercase letters, numbers and hyphens.",
        );
      }

      if (RESERVED_PLAN_SLUGS.includes(providedSlug)) {
        throw new ValidationError(
          "This slug is reserved. Please choose another one.",
        );
      }
    }

    const { cardImage, heroImage } = readUploadedFiles(req);

    if (!cardImage) {
      throw new ValidationError("Card image is required.");
    }

    if (!isImageKitConfigured()) {
      throw new ImageKitConfigError();
    }

    // ---- 2. Make sure the slug is free (before uploading anything) ----
    if (
      providedSlug &&
      (await SafarSurakshaPlan.exists({ slug: providedSlug }))
    ) {
      res.status(409).json({
        success: false,
        message: "A plan with this slug already exists.",
      });
      return;
    }

    const slug = providedSlug || (await generateUniqueSlug(name.en));

    const trackImage = async (file: UploadedFile) => {
      uploadedFileIds.push(file.fileId);
      return file;
    };
    const card = await trackImage(cardImage);
    const hero = heroImage ? await trackImage(heroImage) : null;

    // ---- 4. Save to MongoDB ----
    const plan = await SafarSurakshaPlan.create({
      serviceId: extra.service._id,
      serviceCode: extra.service.code,
      ...extra.content,
      ...(await extraMedia(req, trackImage)),
      slug,
      ...(cost !== undefined ? { purchaseCostPaise: cost } : {}),
      validityDays: days,
      status: status as PlanStatus,
      ...(typeof body["showOnHomepageSlider"] === "boolean"
        ? { showOnHomepageSlider: body["showOnHomepageSlider"] }
        : {}),
      featured,
      provider: { name: providerName },
      name,
      tagline,
      audience,
      summary,
      image: {
        card: card.url,
        hero: hero?.url ?? "",
        cardFileId: card.fileId,
        ...(hero ? { heroFileId: hero.fileId } : {}),
      },
      price: {
        amount,
        gstPercent,
        totalAmount: calculateTotalWithGst(amount, gstPercent),
        currency: "INR",

        isPlaceholder: priceRecord["isPlaceholder"] === true,
      },
      highlights,
      benefits,
      ctas: {
        explore: { label: exploreLabel },
        purchase: { label: purchaseLabel },
      },
    });

    res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      plan: adminPlan(plan),
    });
  } catch (error) {
    // Don't leave orphan images in ImageKit if saving to the database failed
    for (const fileId of uploadedFileIds) {
      await deleteImage(fileId).catch((cleanupError: unknown) => {
        console.error("Could not clean up uploaded image:", cleanupError);
      });
    }

    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    if (error instanceof ImageKitConfigError) {
      console.error(error.message);
      res.status(500).json({
        success: false,
        message: "Image storage is not configured on the server.",
      });
      return;
    }

    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "A plan with this slug already exists.",
      });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message:
          Object.values(error.errors)[0]?.message ?? "Invalid plan data.",
      });
      return;
    }

    console.error("Create Safar Suraksha plan error:", error);

    res.status(500).json({
      success: false,
      message:
        uploadedFileIds.length > 0
          ? "Internal server error."
          : "Image upload or save failed.",
    });
  }
};

// GET /api/admin/safar-suraksha/plans/:id   (admin — one plan, used to pre-fill the edit form)
export const getAdminSafarSurakshaPlanById: RequestHandler = async (
  req,
  res,
) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid plan id.",
      });
      return;
    }

    const plan = await SafarSurakshaPlan.findById(id).select(
      "+purchaseCostPaise +providerPlanId",
    );

    if (!plan) {
      res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      plan: adminPlan(plan),
    });
  } catch (error) {
    console.error("Get admin Safar Suraksha plan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PUT /api/admin/safar-suraksha/plans/:id   (:id is the MongoDB _id)
// JSON plan fields and verified ImageKit references.
// "cardImage" = image (optional — only to replace), "heroImage" = image (optional — only to replace)
export const updateSafarSurakshaPlan: RequestHandler = async (req, res) => {
  const uploadedFileIds: string[] = []; // new images — removed again if saving fails
  const replacedFileIds: string[] = []; // old images — removed after saving succeeds

  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      throw new ValidationError("Invalid plan id.");
    }

    const plan = await SafarSurakshaPlan.findById(id).select(
      "+purchaseCostPaise +providerPlanId",
    );

    if (!plan) {
      res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
      return;
    }

    // ---- 1. Read + validate the text fields (same rules as create) ----
    let body: Record<string, unknown>;

    try {
      body = asRecord(
        JSON.parse(readString((req.body as Record<string, unknown>)?.["data"])),
      );
    } catch {
      throw new ValidationError("Invalid form data.");
    }

    const extra = await contentFields(body, plan);
    if (
      typeof body["updatedAt"] !== "string" ||
      body["updatedAt"] !== plan.updatedAt?.toISOString()
    ) {
      res.status(409).json({
        success: false,
        message: "Plan changed. Reload before saving.",
      });
      return;
    }
    const providerName = readString(asRecord(body["provider"])["name"]);

    if (!providerName || providerName.length > PLAN_LIMITS.PROVIDER_MAX) {
      throw new ValidationError(
        `Provider name is required (max ${PLAN_LIMITS.PROVIDER_MAX} characters).`,
      );
    }

    const name = readLocalized(body["name"], "Name", PLAN_LIMITS.NAME_MAX);
    const tagline = readLocalized(
      body["tagline"],
      "Tagline",
      PLAN_LIMITS.TAGLINE_MAX,
    );
    const audience = readLocalized(
      body["audience"],
      "Audience",
      PLAN_LIMITS.AUDIENCE_MAX,
    );
    const summary = readLocalized(
      body["summary"],
      "Summary",
      PLAN_LIMITS.SUMMARY_MAX,
    );

    const status = readString(body["status"]) || plan.status;

    if (!(PLAN_STATUSES as readonly string[]).includes(status)) {
      throw new ValidationError("Please choose a valid status.");
    }

    const featured = body["featured"] === true;

    const priceRecord = asRecord(body["price"]);
    const amount = Number(priceRecord["amount"]);
    const cost = body["purchaseCostPaise"],
      days = body["validityDays"];
    if (
      cost !== undefined &&
      (typeof cost !== "number" ||
        !Number.isSafeInteger(cost) ||
        cost < 0 ||
        cost > PLAN_LIMITS.PRICE_MAX * 100)
    )
      throw new ValidationError("Invalid purchase cost.");
    if (
      days !== undefined &&
      (typeof days !== "number" ||
        !Number.isSafeInteger(days) ||
        days < 1 ||
        days > 36500)
    )
      throw new ValidationError("Validity must be 1–36500 days.");

    if (
      priceRecord["amount"] === "" ||
      priceRecord["amount"] === null ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      amount > PLAN_LIMITS.PRICE_MAX
    ) {
      throw new ValidationError("Please enter a valid price.");
    }

    const gstPercent = readGstPercent(priceRecord["gstPercent"]);
    const indicative =
      typeof priceRecord["isPlaceholder"] === "boolean"
        ? priceRecord["isPlaceholder"]
        : plan.price.isPlaceholder;
    const commercialChanged =
      amount !== plan.price.amount ||
      gstPercent !== plan.price.gstPercent ||
      indicative !== plan.price.isPlaceholder ||
      (days !== undefined && days !== plan.validityDays) ||
      (cost !== undefined && cost !== plan.purchaseCostPaise);
    if (
      commercialChanged &&
      (await Service.exists({ commercePlanId: plan._id }))
    )
      throw new ValidationError("Manage commercial terms in Manage Services.");
    if (
      commercialChanged &&
      ((days ?? plan.validityDays) == null ||
        (cost ?? plan.purchaseCostPaise) == null)
    )
      throw new ValidationError(
        "Confirm the purchase cost and validity before changing pricing.",
      );

    const highlights = readHighlights(body["highlights"]);
    const benefits = readBenefits(body["benefits"]);

    const ctaRecord = asRecord(body["ctas"]);
    const exploreLabel = readLocalized(
      asRecord(ctaRecord["explore"])["label"],
      "Explore button label",
      PLAN_LIMITS.CTA_LABEL_MAX,
    );
    const purchaseLabel = readLocalized(
      asRecord(ctaRecord["purchase"])["label"],
      "Purchase button label",
      PLAN_LIMITS.CTA_LABEL_MAX,
    );

    // Blank slug keeps the current one. A changed slug must be valid and not used by another plan.
    const providedSlug = readString(body["slug"]).toLowerCase();
    const slug = providedSlug || plan.slug;

    if (slug !== plan.slug) {
      if (slug.length > PLAN_LIMITS.SLUG_MAX || !PLAN_SLUG_PATTERN.test(slug)) {
        throw new ValidationError(
          "Slug may only contain lowercase letters, numbers and hyphens.",
        );
      }

      if (RESERVED_PLAN_SLUGS.includes(slug)) {
        throw new ValidationError(
          "This slug is reserved. Please choose another one.",
        );
      }

      if (await SafarSurakshaPlan.exists({ slug, _id: { $ne: plan._id } })) {
        res.status(409).json({
          success: false,
          message: "A plan with this slug already exists.",
        });
        return;
      }
    }

    const { cardImage, heroImage } = readUploadedFiles(req);
    const removeHero = body["removeHero"] === true;

    if ((cardImage || heroImage) && !isImageKitConfigured()) {
      throw new ImageKitConfigError();
    }

    const trackImage = async (file: UploadedFile) => {
      uploadedFileIds.push(file.fileId);
      return file;
    };
    const card = cardImage ? await trackImage(cardImage) : null;
    const hero = heroImage ? await trackImage(heroImage) : null;

    // ---- 3. Apply the changes ----
    // contentFields verifies ownership before a legacy plan is linked.
    if (!plan.serviceId) {
      plan.set("serviceId", extra.service._id, { overwriteImmutable: true });
      plan.set("serviceCode", extra.service.code, { overwriteImmutable: true });
    }
    plan.set({
      ...extra.content,
      ...(await extraMedia(req, trackImage, plan, replacedFileIds)),
      slug,
      ...(cost !== undefined ? { purchaseCostPaise: cost } : {}),
      ...(days !== undefined ? { validityDays: days } : {}),
      status: status as PlanStatus,
      ...(typeof body["showOnHomepageSlider"] === "boolean"
        ? { showOnHomepageSlider: body["showOnHomepageSlider"] }
        : {}),
      featured,
      provider: { name: providerName },
      name,
      tagline,
      audience,
      summary,
      price: {
        amount,
        gstPercent,
        totalAmount: calculateTotalWithGst(amount, gstPercent),
        currency: "INR",
        period: plan.price.period, // Retain legacy metadata only.
        isPlaceholder: indicative,
      },
      highlights,
      benefits,
      ctas: {
        explore: { label: exploreLabel },
        purchase: { label: purchaseLabel },
      },
    });

    if (card) {
      if (plan.image.cardFileId) replacedFileIds.push(plan.image.cardFileId);

      plan.set("image.card", card.url);
      plan.set("image.cardFileId", card.fileId);
    }

    if (hero) {
      if (plan.image.heroFileId) replacedFileIds.push(plan.image.heroFileId);

      plan.set("image.hero", hero.url);
      plan.set("image.heroFileId", hero.fileId);
    } else if (removeHero) {
      if (plan.image.heroFileId) replacedFileIds.push(plan.image.heroFileId);

      plan.set("image.hero", "");
      plan.set("image.heroFileId", undefined);
    }

    plan.$where = { updatedAt: new Date(String(body["updatedAt"])) };
    await plan.save();

    // The old images are no longer used. A failure here should not undo the update.
    for (const fileId of replacedFileIds) {
      await deleteImage(fileId).catch((cleanupError: unknown) => {
        console.error(
          "Could not delete replaced image from ImageKit:",
          cleanupError,
        );
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan updated successfully.",
      plan: adminPlan(plan),
    });
  } catch (error) {
    // Don't leave orphan images in ImageKit if saving to the database failed
    for (const fileId of uploadedFileIds) {
      await deleteImage(fileId).catch((cleanupError: unknown) => {
        console.error("Could not clean up uploaded image:", cleanupError);
      });
    }

    if (error instanceof mongoose.Error.DocumentNotFoundError) {
      res.status(409).json({
        success: false,
        message: "Plan changed. Reload before saving.",
      });
      return;
    }

    if (error instanceof ValidationError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }

    if (error instanceof ImageKitConfigError) {
      console.error(error.message);
      res.status(500).json({
        success: false,
        message: "Image storage is not configured on the server.",
      });
      return;
    }

    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "A plan with this slug already exists.",
      });
      return;
    }

    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({
        success: false,
        message:
          Object.values(error.errors)[0]?.message ?? "Invalid plan data.",
      });
      return;
    }

    console.error("Update Safar Suraksha plan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PATCH /api/admin/safar-suraksha/plans/:id/status   (:id is the MongoDB _id)
// body: { status: "active" | "inactive" }
export const updateSafarSurakshaPlanStatus: RequestHandler = async (
  req,
  res,
) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid plan id.",
      });
      return;
    }

    const status = readString(asRecord(req.body)["status"]);

    if (!(PLAN_STATUSES as readonly string[]).includes(status)) {
      res.status(400).json({
        success: false,
        message: "Please choose a valid status.",
      });
      return;
    }

    const plan = await SafarSurakshaPlan.findById(id).select(
      "+purchaseCostPaise +providerPlanId",
    );

    if (!plan) {
      res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
      return;
    }

    if (
      status === "active" &&
      (plan.serviceCode ?? "SAFAR_SURAKSHA") === "SAFAR_SURAKSHA" &&
      !mappedProduct(plan.slug, plan.providerPlanId, env.LAWYERED_PLAN_MAP)
    ) {
      res.status(400).json({
        success: false,
        message:
          "Edit this plan and set its Lawyered Plan ID before activation.",
      });
      return;
    }
    plan.status = status as PlanStatus;
    await plan.save();

    res.status(200).json({
      success: true,
      message: "Plan status updated.",
      plan: adminPlan(plan),
    });
  } catch (error) {
    console.error("Update Safar Suraksha plan status error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE /api/admin/safar-suraksha/plans/:id   (:id is the MongoDB _id)
export const deleteSafarSurakshaPlan: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid plan id.",
      });
      return;
    }

    if (await Service.exists({ commercePlanId: id })) {
      res.status(409).json({
        success: false,
        message:
          "This record is linked to a service. Archive the service instead.",
      });
      return;
    }
    const deleted = await SafarSurakshaPlan.findByIdAndDelete(id);

    if (!deleted) {
      res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
      return;
    }

    // Remove the images from ImageKit too (only images uploaded from the admin panel have file ids).
    // A failure here should not undo the delete, so it is only logged.
    const fileIds = [
      deleted.image.cardFileId,
      deleted.image.heroFileId,
      ...mediaKeys.map((k) => deleted.mediaIds?.[k]),
    ].filter((fileId): fileId is string => Boolean(fileId));

    for (const fileId of fileIds) {
      await deleteImage(fileId).catch((cleanupError: unknown) => {
        console.error("Could not delete image from ImageKit:", cleanupError);
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Safar Suraksha plan error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
