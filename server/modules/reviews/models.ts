import { model, Schema } from "mongoose";
import {
  choice,
  count,
  date,
  driver,
  ref,
  label,
  service,
} from "../operations/fields.js";
const timestamps = { timestamps: true };
export const Plan = model(
  "ReviewPlan",
  new Schema(
    {
      service,
      name: label,
      pricePaise: count(),
      gstPercent: { type: Number, min: 0, max: 100, default: 0 },
      costPaise: count(),
      days: count(1),
      features: [String],
      benefits: [String],
      active: Boolean,
    },
    timestamps,
  ),
);
export const Subscription = model(
  "DriverSubscription",
  new Schema(
    {
      driver,
      plan: ref("ReviewPlan"),
      terms: {
        type: new Schema(
          {
            name: label,
            days: count(1),
            pricePaise: count(),
            costPaise: count(),
            gstPercent: Number,
            features: [String],
            benefits: [String],
          },
          { _id: false },
        ),
      },
      previous: ref("DriverSubscription", false),
      requestKey: { type: String, unique: true, sparse: true },
      pendingDriver: {
        type: Schema.Types.ObjectId,
        unique: true,
        sparse: true,
      },
      expires: Date,
      settlingAt: Date,
      verifyingUntil: Date,
      couponId: Schema.Types.ObjectId,
      customerHash: { type: String, select: false },
      couponCode: String,
      checkout: { type: Schema.Types.Mixed, select: false },
      startsAt: Date,
      endsAt: Date,
      status: choice("expired", "active", "pending", "cancelled", "failed"),
      discountPercent: { ...count(), max: 100 },
    },
    timestamps,
  ).index({ driver: 1, status: 1, endsAt: 1 }),
);
export const Trial = model(
  "TrialAllocation",
  new Schema(
    {
      driver,
      requestKey: { type: String, unique: true, sparse: true },
      kind: choice("default", "extension"),
      allocated: count(1),
      used: count(),
      consumedRides: [{ type: Schema.Types.ObjectId, select: false }],
      rules: ref("BusinessRule"),
      assignedBy: ref("User", false),
    },
    timestamps,
  )
    .pre("validate", function () {
      if (this.used > this.allocated)
        this.invalidate("used", "Cannot exceed allocation");
      if (this.kind === "extension" && !this.assignedBy)
        this.invalidate("assignedBy", "An extension needs an administrator");
    })
    .index({ driver: 1, createdAt: -1 }),
);
const point = {
  address: label,
  lat: { type: Number, min: -90, max: 90, required: true },
  lng: { type: Number, min: -180, max: 180, required: true },
};
const ride = new Schema(
  {
    driver,
    vehicle: ref("DriverVehicle", false),
    rideId: { ...label, unique: true },
    subscription: ref("DriverSubscription", false),
    trial: ref("TrialAllocation", false),
    start: point,
    end: new Schema(point, { _id: false }),
    startedAt: date,
    endedAt: Date,
    durationSeconds: Number,
    qrHash: { type: String, unique: true, sparse: true, select: false },
    status: choice("ongoing", "completed"),
  },
  timestamps,
);
ride.pre("validate", function () {
  if (Boolean(this.subscription) === Boolean(this.trial))
    this.invalidate("trial", "Select a trial or subscription");
  if (
    this.status === "completed" &&
    (!this.endedAt ||
      !this.end ||
      !this.qrHash ||
      !this.startedAt ||
      this.endedAt <= this.startedAt ||
      this.durationSeconds !==
        Math.floor((+this.endedAt - +this.startedAt) / 1000))
  )
    this.invalidate("endedAt", "Incomplete ride or invalid duration");
});
ride.index(
  { driver: 1 },
  { unique: true, partialFilterExpression: { status: "ongoing" } },
);
ride.index({ driver: 1, startedAt: -1 });
export const Ride = model("Ride", ride);
const star = { ...count(1), max: 5 };
export const Review = model(
  "Review",
  new Schema(
    {
      ride: { ...ref("Ride"), unique: true },
      driver,
      rules: ref("BusinessRule"),
      passengerName: { ...label, select: false },
      passengerMobile: { ...label, select: false },
      comment: String,
      ratings: {
        behaviour: star,
        driving: star,
        cleanliness: star,
        safety: star,
        punctuality: star,
        overall: star,
      },
      submittedAt: date,
      visibleAt: date,
      dayIST: label,
      dailySlot: Number,
      status: choice("pending", "verified", "rejected"),
      flagged: Boolean,
      verifiedBy: ref("User", false),
      internalRemarks: { type: String, select: false },
    },
    timestamps,
  )
    .index({ driver: 1, dayIST: 1 })
    .index(
      { driver: 1, dayIST: 1, dailySlot: 1 },
      {
        unique: true,
        partialFilterExpression: { dailySlot: { $exists: true } },
      },
    )
    .index({ driver: 1, visibleAt: 1 }),
);
export const ReviewDiscount = model(
  "ReviewDiscount",
  new Schema(
    {
      driver: { ...driver, unique: true },
      percent: { ...count(), max: 100 },
      assignedBy: ref("User"),
    },
    timestamps,
  ),
);
