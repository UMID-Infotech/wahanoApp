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
    // Commercial source of truth. The linked record retains the integration identity.
    commercePlanId: mongoose.Schema.Types.ObjectId,
    activationWorkflow: {
      type: String,
      enum: ["lawyered", "subscription", "manual_badge", null],
    },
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
// Catalogue initialization only prepares indexes; records are managed by admins.
export async function initializeServiceCatalog() {
  await Service.init();
}

export function visible(mobile = false) {
  return {
    archived: { $ne: true },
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
    commercePlanId: record.commercePlanId,
    pricePaise: record.pricePaise,
    gstPercent: record.gstPercent,
    validityDays: record.validityDays,
  };
}
