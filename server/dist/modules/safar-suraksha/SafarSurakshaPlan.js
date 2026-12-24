import { collections } from "../../config/safarSurakshaCollections.js";
//
// One document per protection plan shown in the /wahano-safar-suraksha "Protection Plans" section
// and on the plan detail page (/safar-suraksha/:slug). Stored in services_and_plans or its existing legacy collection.
//
// The fields mirror the objects inside "plans" in
// apps/web/src/features/website/safar-suraksha/data/plans.json:
//
//   slug, status, featured, provider.name,
//   name / tagline / audience / summary   -> { hinglish, hi, en }
//   image { card, hero }, price { amount, gstPercent, totalAmount, currency, period, isPlaceholder },
//   highlights [{ icon, text }], benefits [{ id, title, icon? }],
//   ctas { explore.label, purchase.label }
//
// `image.cardFileId` / `image.heroFileId` are ImageKit file ids, kept so the images can be
// deleted from ImageKit when a plan added from the admin panel is deleted. Plans imported
// from the JSON file keep their local image paths and have no file ids.
//
// `price.amount` is the price WITHOUT GST. `price.gstPercent` is the GST rate (0-100) and
// `price.totalAmount` is amount + GST. totalAmount is always recalculated on save
// (see the pre-validate hook below), so it can never go out of sync with the other two.
//
// NOTE: the section-level texts (eyebrow, title, description, notes) are not stored per plan.
import { validIcon } from "../services/iconUrl.js";
import mongoose from "mongoose";
export const PLAN_STATUSES = ["active", "inactive"];
// Must match the icons handled by PlanIcon in the frontend
export const PLAN_ICONS = [
    "shield",
    "medical",
    "disability",
    "family",
];
export function isPlanIcon(value) {
    return (PLAN_ICONS.includes(value) ||
        (value.startsWith("https://") && validIcon(value)));
}
export { validIcon };
export const PRICE_PERIODS = ["month", "quarter", "year"];
// Rounds a rupee value to 2 decimals (avoids 0.1 + 0.2 style float noise)
export const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
// GST in rupees for a (taxable) amount and a GST percentage
export const calculateGstAmount = (amount, gstPercent) => roundMoney((amount * gstPercent) / 100);
// amount + GST
export const calculateTotalWithGst = (amount, gstPercent) => roundMoney(amount + calculateGstAmount(amount, gstPercent));
export const PLAN_LIMITS = Object.freeze({
    SLUG_MAX: 80,
    PROVIDER_MAX: 80,
    NAME_MAX: 100,
    TAGLINE_MAX: 150,
    AUDIENCE_MAX: 80,
    SUMMARY_MAX: 500,
    HIGHLIGHT_TEXT_MAX: 80,
    HIGHLIGHTS_MIN: 1,
    BENEFIT_TITLE_MAX: 100,
    CTA_LABEL_MAX: 40,
    PRICE_MAX: 10_000_000,
    GST_MIN: 0,
    GST_MAX: 100,
});
export const PLAN_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// /safar-suraksha/<slug> must not hide the fixed pages that already live under /wahano-safar-suraksha
export const RESERVED_PLAN_SLUGS = [
    "become-agent",
    "profile",
    "login",
    "agent-login",
    "apply",
];
const localizedTextSchema = (label, maxlength) => new mongoose.Schema({
    hinglish: {
        type: String,
        required: [true, `${label} (Hinglish) is required.`],
        trim: true,
        maxlength,
    },
    hi: {
        type: String,
        required: [true, `${label} (Hindi) is required.`],
        trim: true,
        maxlength,
    },
    en: {
        type: String,
        required: [true, `${label} (English) is required.`],
        trim: true,
        maxlength,
    },
}, { _id: false });
const highlightSchema = new mongoose.Schema({
    showOnBanner: { type: Boolean, default: false },
    icon: {
        type: String,
        validate: { validator: isPlanIcon, message: "Invalid highlight icon." },
        default: "shield",
    },
    text: {
        type: localizedTextSchema("Highlight", PLAN_LIMITS.HIGHLIGHT_TEXT_MAX),
        required: true,
    },
}, { _id: false });
const benefitSchema = new mongoose.Schema({
    icon: {
        type: String,
        validate: { validator: validIcon, message: "Invalid benefit icon." },
    },
    id: {
        type: String,
        required: [true, "Benefit id is required."],
        trim: true,
        lowercase: true,
    },
    title: {
        type: localizedTextSchema("Benefit title", PLAN_LIMITS.BENEFIT_TITLE_MAX),
        required: true,
    },
}, 
// `id: false` stops Mongoose adding its own virtual `id`, so our `id` field is used as-is
{ _id: false, id: false });
const safarSurakshaPlanSchema = new mongoose.Schema({
    slug: {
        type: String,
        required: [true, "Slug is required."],
        unique: true,
        trim: true,
        lowercase: true,
        maxlength: PLAN_LIMITS.SLUG_MAX,
        match: [
            PLAN_SLUG_PATTERN,
            "Slug may only contain lowercase letters, numbers and hyphens.",
        ],
    },
    serviceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        index: true,
        immutable: true,
    },
    serviceCode: { type: String, immutable: true },
    providerPlanId: {
        type: Number,
        min: 1,
        validate: Number.isSafeInteger,
        select: false,
    },
    longDescription: {
        en: { type: String, maxlength: 10000 },
        hi: { type: String, maxlength: 10000 },
        hinglish: { type: String, maxlength: 10000 },
    },
    media: {
        webVideo: String,
        mobileVideo: String,
        webThumbnail: String,
        mobileThumbnail: String,
        mobileCard: String,
        mobileBanner: String,
    },
    mediaIds: {
        webThumbnail: String,
        mobileThumbnail: String,
        mobileCard: String,
        mobileBanner: String,
    },
    purchaseCostPaise: {
        type: Number,
        min: 0,
        validate: Number.isSafeInteger,
        select: false,
    },
    validityDays: { type: Number, min: 1, validate: Number.isSafeInteger },
    status: {
        type: String,
        enum: { values: PLAN_STATUSES, message: "Invalid status." },
        default: "active",
        index: true,
    },
    showOnHomepageSlider: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    provider: {
        name: {
            type: String,
            required: [true, "Provider name is required."],
            trim: true,
            maxlength: PLAN_LIMITS.PROVIDER_MAX,
        },
    },
    name: {
        type: localizedTextSchema("Name", PLAN_LIMITS.NAME_MAX),
        required: true,
    },
    tagline: {
        type: localizedTextSchema("Tagline", PLAN_LIMITS.TAGLINE_MAX),
        required: true,
    },
    audience: {
        type: localizedTextSchema("Audience", PLAN_LIMITS.AUDIENCE_MAX),
        required: true,
    },
    summary: {
        type: localizedTextSchema("Summary", PLAN_LIMITS.SUMMARY_MAX),
        required: true,
    },
    image: {
        card: {
            type: String,
            required: [true, "Card image is required."],
            trim: true,
        },
        hero: { type: String, trim: true, default: "" },
        cardFileId: { type: String, trim: true },
        heroFileId: { type: String, trim: true },
    },
    price: {
        amount: {
            type: Number,
            required: [true, "Price is required."],
            min: [0, "Price cannot be negative."],
            max: [PLAN_LIMITS.PRICE_MAX, "Price is too high."],
        },
        gstPercent: {
            type: Number,
            default: 0,
            min: [PLAN_LIMITS.GST_MIN, "GST cannot be negative."],
            max: [PLAN_LIMITS.GST_MAX, "GST cannot be more than 100%."],
        },
        // Price + GST. Filled in automatically by the pre-validate hook below.
        totalAmount: {
            type: Number,
            default: 0,
            min: [0, "Total cannot be negative."],
        },
        currency: { type: String, enum: ["INR"], default: "INR" },
        period: {
            type: String,
            enum: { values: PRICE_PERIODS, message: "Invalid price period." },
        },
        isPlaceholder: { type: Boolean, default: false },
    },
    highlights: {
        type: [highlightSchema],
        validate: {
            validator: (value) => value.length >= PLAN_LIMITS.HIGHLIGHTS_MIN &&
                value.filter((h) => h.showOnBanner).length <= 4,
            message: "Add at least one highlight and choose up to four for the banner.",
        },
    },
    benefits: {
        type: [benefitSchema],
        default: [],
    },
    ctas: {
        explore: {
            label: {
                type: localizedTextSchema("Explore button label", PLAN_LIMITS.CTA_LABEL_MAX),
                required: true,
            },
        },
        purchase: {
            label: {
                type: localizedTextSchema("Purchase button label", PLAN_LIMITS.CTA_LABEL_MAX),
                required: true,
            },
        },
    },
}, {
    timestamps: true,
    collection: collections.plans,
});
// Keeps price.totalAmount = price.amount + GST whenever a plan is created or saved
safarSurakshaPlanSchema.pre("validate", function () {
    const amount = Number(this.price?.amount);
    const gstPercent = Number(this.price?.gstPercent ?? 0);
    if (Number.isFinite(amount) && Number.isFinite(gstPercent)) {
        this.set("price.totalAmount", calculateTotalWithGst(amount, gstPercent));
    }
});
safarSurakshaPlanSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, mediaIds: _mediaIds, ...safePlan } = ret;
        const image = safePlan["image"];
        if (image) {
            // ImageKit file ids are internal — never sent to the browser
            const { cardFileId: _cardFileId, heroFileId: _heroFileId, ...safeImage } = image;
            safePlan["image"] = safeImage;
        }
        return safePlan;
    },
});
const SafarSurakshaPlan = mongoose.model("SafarSurakshaPlan", safarSurakshaPlanSchema);
export default SafarSurakshaPlan;
//# sourceMappingURL=SafarSurakshaPlan.js.map