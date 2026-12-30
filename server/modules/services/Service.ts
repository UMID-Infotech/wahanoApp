import { integration } from "../finance/paymentController.js";
import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    serviceType: { type: String, enum: ["third_party", "wahano", "combo"] },
    comboItems: {
      type: [
        new mongoose.Schema(
          { serviceId: { type: String, required: true }, planId: String },
          { _id: false },
        ),
      ],
      default: undefined,
    },
    externalServiceId: {
      type: String,
      trim: true,
      maxlength: 100,
      select: false,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      match: /^[A-Z][A-Z0-9_]{1,59}$/,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      match: /^[a-z0-9]+(-[a-z0-9]+)*$/,
      maxlength: 100,
    },
    name: { type: String, trim: true, required: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 1000 },
    icon: { type: String, default: "", maxlength: 500 },
    image: { type: String, default: "", maxlength: 500 },
    archived: Boolean,
    displayOrder: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
    // Custom services can publish one fixed offer. Built-in plans own their own prices.
    pricePaise: { type: Number, min: 0, validate: Number.isSafeInteger },
    costPaise: {
      type: Number,
      min: 0,
      validate: Number.isSafeInteger,
      select: false,
    },
    gstPercent: { type: Number, min: 0, max: 100 },
    validityDays: { type: Number, min: 1, validate: Number.isSafeInteger },
    badgeRequests: { type: Boolean, default: false },
    webVisible: { type: Boolean, default: true },
    mobileVisible: { type: Boolean, default: true },
    purchaseEnabled: { type: Boolean, default: true },
    comingSoon: { type: Boolean, default: false },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "services" },
);
// Legacy rows may share a position. Reserve each position on create or edit.
schema.index(
  { displayOrder: 1 },
  { unique: true, partialFilterExpression: { archived: false } },
);
schema.index(
  { badgeRequests: 1 },
  { unique: true, partialFilterExpression: { badgeRequests: true } },
);
const Service = mongoose.model("Service", schema);
export default Service;
export const defaults = [
  {
    code: "SAFAR_SURAKSHA",
    name: "Wahano Safar Suraksha",
    slug: "wahano-safar-suraksha",
    isActive: true,
    displayOrder: 1,
  },
  {
    code: "REVIEW_RATING",
    name: "Wahano Review & Rating",
    slug: "wahano-review-rating",
    isActive: false,
    displayOrder: 2,
  },
];
// Runtime initialization must not create missing service master records.
export async function initializeServiceCatalog() {
  await Service.init();
}

// Explicit legacy migration and disposable test fixture only; never call on startup.
export async function ensureServices() {
  await initializeServiceCatalog();
  for (const item of defaults)
    await Service.updateOne(
      { code: item.code },
      {
        $setOnInsert: { ...item, createdAt: new Date(), updatedAt: new Date() },
      },
      { upsert: true, timestamps: false },
    );
}

export function visible(mobile = false) {
  return {
    isActive: true,
    [mobile ? "mobileVisible" : "webVisible"]: { $ne: false },
  };
}
export async function safarAvailability(mobile = false) {
  const record = await Service.findOne({
    code: "SAFAR_SURAKSHA",
    ...visible(mobile),
  });
  if (!record || integration(record) !== "lawyered") return null;
  return {
    comingSoon: record.comingSoon,
    purchaseEnabled: record.purchaseEnabled && !record.comingSoon,
  };
}

export function serviceKind(code: string, saved?: string | null) {
  return code === "SAFAR_SURAKSHA"
    ? "third_party"
    : code === "REVIEW_RATING"
      ? "wahano"
      : saved;
}
