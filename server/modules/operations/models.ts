import { model, Schema } from "mongoose";
import { count, ref, choice, date, label, driver, service } from "./fields.js";
const timestamps = { timestamps: true };
const rules = new Schema(
  {
    version: { ...count(1), unique: true, immutable: true },
    effectiveAt: date,
    scope: { type: String, enum: ["commission", "review", "wallet"] },
    serviceCode: String,
    previous: Schema.Types.Mixed,
    minCoins: Number,
    maxPercent: Number,
    expiryMonths: Number,
    autoRedeem: Boolean,
    perRide: Number,
    changedBy: ref("User", false),
    agentPaise: { ...count(), required: false },
    franchisePaise: { ...count(), required: false },
    sharedTarget: Boolean,
    target: { ...count(1), required: false },
    aboveTargetPaise: { ...count(), required: false },
    bonusTarget: { ...count(), required: false },
    bonusPaise: { ...count(), required: false },
    spendPaise: { ...count(1), required: false },
    coins: { ...count(1), required: false },
    coinPaise: { ...count(1), required: false },
    unlockMonths: { ...count(), required: false },
    dailyReviews: { ...count(1), required: false },
    visibilityMinutes: { ...count(), required: false },
    trialRides: { ...count(), required: false },
  },
  timestamps,
);
// A rule change inserts a version. Historical transactions reference that version.
rules.index({ effectiveAt: -1, version: -1 });
export const Rules = model("BusinessRule", rules);
export const Login = model(
  "LoginActivity",
  new Schema(
    {
      user: ref("User", false),
      identity: String,
      ip: String,
      device: String,
      browser: String,
      method: String,
      result: choice("success", "failed", "blocked", "logout"),
      platform: choice("web", "mobile"),
      at: date,
    },
    timestamps,
  )
    .index({ user: 1, at: -1 })
    .index({ at: -1, _id: -1 }),
);
export const Activity = model(
  "AdminActivity",
  new Schema(
    {
      actor: ref("User"),
      emailPending: { type: String, enum: ["simulate", "smtp"], select: false },
      identity: String,
      before: Schema.Types.Mixed,
      after: Schema.Types.Mixed,
      target: String,
      action: label,
      module: label,
      subjectId: Schema.Types.ObjectId,
      at: date,
    },
    timestamps,
  )
    .index({ actor: 1, at: -1 })
    .index({ emailPending: 1, at: 1 }, { sparse: true })
    .index({ at: -1, _id: -1 }),
);
export const Restriction = model(
  "MobileRestriction",
  new Schema(
    {
      phone: { ...label, unique: true, match: /^[6-9]\d{9}$/ },
      blocked: { type: Boolean, required: true },
      reason: String,
      changedBy: ref("User"),
    },
    timestamps,
  ),
);
const publicMedia = new Schema(
  {
    url: { type: String, required: true },
    fileId: { type: String, required: true },
    mime: String,
    size: Number,
    duration: Number,
  },
  { _id: false },
);
export const Vehicle = model(
  "DriverVehicle",
  new Schema(
    {
      driver,
      registration: { ...label, unique: true },
      category: label,
      make: label,
      model: String,
      colour: String,
      seats: { type: Number, min: 1, max: 100 },
      showRegistration: { type: Boolean, default: false },
      publicPhotos: { type: Map, of: publicMedia, default: undefined },
      publicVideo: publicMedia,
      front: String,
      rear: String,
      left: String,
      right: String,
      video: { type: String, select: false },
    },
    timestamps,
  ).index({ driver: 1 }),
);
export const Profile = model(
  "DriverProfile",
  new Schema(
    {
      driver: { ...driver, unique: true },
      vehicle: ref("DriverVehicle"),
      licence: { ...label, select: false },
      submittingUntil: Date,
      lastDecision: {
        method: String,
        remarks: String,
        reviewer: ref("User", false),
        at: Date,
      },
      licenceFile: { type: String, select: false },
      validUntil: date,
      status: choice("pending", "approved", "rejected", "resubmitted"),
      active: { type: Boolean, required: true },
    },
    { timestamps: true },
  ).index({ status: 1, active: 1 }),
);
export const Verification = model(
  "DriverVerification",
  new Schema(
    {
      profile: ref("DriverProfile"),
      method: choice("video", "phone"),
      decision: choice("approved", "rejected"),
      remarks: {
        type: String,
        required: function () {
          return this.decision === "rejected";
        },
      },
      reviewer: ref("User"),
      at: date,
    },
    timestamps,
  ).index({ profile: 1, at: -1 }),
);
const state = choice(
  "Open",
  "Under Review",
  "In Progress",
  "Resolved",
  "Closed",
);
export const Complaint = model(
  "Complaint",
  new Schema(
    {
      driver,
      service,
      description: label,
      status: state,
      resolution: String,
      history: [{ status: state, at: date, by: ref("User"), remarks: String }],
    },
    { timestamps: true },
  )
    .index({ driver: 1, createdAt: -1 })
    .pre("save", function () {
      this.$locals.newComplaint = this.isNew;
    })
    .post("save", async function (doc) {
      if (!doc.$locals.newComplaint) return;
      const { alertAdmin } = await import("../notifications/business.js");
      await alertAdmin(
        "complaint.created",
        String(doc._id),
        "New complaint",
        "Complaints & support · CMP-" + doc._id,
        { service: doc.service },
      );
    })
    .index({ status: 1, service: 1 }),
);
export const Banner = model(
  "Banner",
  new Schema(
    {
      service,
      title: label,
      image: label,
      mobileImage: String,
      cta: String,
      placement: { type: String, enum: ["home", "service"], default: "home" },
      startsAt: Date,
      endsAt: Date,
      desktopData: { type: Buffer, select: false },
      mobileData: { type: Buffer, select: false },
      desktopType: String,
      mobileType: String,
      link: String,
      active: Boolean,
      order: count(),
    },
    timestamps,
  ),
);
export const Content = model(
  "ServiceContent",
  new Schema(
    {
      service,
      locale: choice("en", "hi", "hinglish"),
      instructions: String,
      terms: String,
      promotion: String,
      features: [String],
      benefits: [String],
      // Legacy metadata only. Prices belong to the underlying plans.
      validDays: Number,
      pricePaise: Number,
      costPaise: { type: Number, select: false },
    },
    timestamps,
  ).index({ service: 1, locale: 1 }, { unique: true }),
);
export const Notification = model(
  "Notification",
  new Schema(
    {
      user: ref("User"),
      event: label,
      body: label,
      request: ref("PaymentRequest", false),
      complaint: ref("Complaint", false),
      readAt: Date,
    },
    { timestamps: true },
  ).index({ user: 1, createdAt: -1 }),
);
export const Email = model(
  "EmailLog",
  new Schema(
    {
      partnerRecipient: { type: Schema.Types.ObjectId, ref: "User" },
      recipient: label,
      event: label,
      key: { type: String, unique: true, sparse: true },
      mode: { type: String, enum: ["simulate", "smtp"] },
      title: String,
      summary: String,
      occurredAt: Date,
      attempts: Number,
      nextAt: Date,
      lease: String,
      leaseUntil: Date,
      history: [{ at: Date, result: String, _id: false }],
      status: choice("queued", "sending", "sent", "failed", "simulated"),
      sentAt: Date,
      errorCode: String,
    },
    timestamps,
  )
    .index({ status: 1, createdAt: -1 })
    .index({ mode: 1, status: 1, nextAt: 1, _id: 1 }),
);

// Append-only policy revisions. The numeric primary key also serializes concurrent publishes.
export const GlobalTerms = model(
  "GlobalTerms",
  new Schema(
    {
      _id: { type: Number, required: true, min: 1 },
      en: { type: String, required: true, trim: true, maxlength: 30000 },
      hi: { type: String, default: "", trim: true, maxlength: 30000 },
      hinglish: { type: String, default: "", trim: true, maxlength: 30000 },
      serviceTerms: {
        type: [
          new Schema(
            {
              serviceId: { type: String, required: true },
              code: String,
              name: String,
              active: Boolean,
              en: { type: String, required: true, maxlength: 30000 },
              hi: String,
              hinglish: String,
            },
            { _id: false },
          ),
        ],
        default: undefined,
      },
      publishedAt: { type: Date, required: true, default: Date.now },
      publishedBy: ref("User"),
    },
    { versionKey: false },
  ),
);
export const latestTerms = () =>
  GlobalTerms.findOne().sort({ _id: -1 }).select("-publishedBy").lean();

export const acceptanceSchema = new Schema(
  {
    version: { type: Number, required: true },
    locale: { type: String, required: true, enum: ["en", "hi", "hinglish"] },
    serviceId: String,
    serviceLocale: String,
    acceptedAt: { type: Date, required: true },
  },
  { _id: false },
);
