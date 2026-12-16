// commissionAmount is a legacy INR discount mirror. Partner earnings are stored on sales.
import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export const COUPON_STATUSES = ["active", "inactive"] as const;

export type CouponStatus = (typeof COUPON_STATUSES)[number];

export interface ICoupon {
  allServices?: boolean;
  expiresOn?: string | null;
  maxUses?: number | null;
  perCustomer?: number | null;
  revision?: number;
  holds?: Array<{ key: string; customer: string; until: Date }>;
  serviceIds?: Types.ObjectId[];
  discountPaise?: number;
  code: string;
  agent: Types.ObjectId | null; // null = admin coupon
  commissionAmount: number;
  status: CouponStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type CouponModel = Model<ICoupon>;

export type CouponDocument = HydratedDocument<ICoupon>;

export const COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;

export const COUPON_LIMITS = Object.freeze({
  CODE_MIN: 3,
  CODE_MAX: 30,
  COMMISSION_MAX: 1_000_000,
});

const couponSchema = new mongoose.Schema<ICoupon, CouponModel>(
  {
    code: {
      type: String,
      required: [true, "Coupon code is required."],
      unique: true,
      trim: true,
      uppercase: true,
      match: [
        COUPON_CODE_PATTERN,
        "Coupon code may only contain letters, numbers, - and _.",
      ],
    },

    agent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    commissionAmount: {
      type: Number,
      required: [true, "Amount is required."],
      min: [1, "Amount must be greater than 0."],
      max: [COUPON_LIMITS.COMMISSION_MAX, "Amount is too high."],
    },

    allServices: Boolean,
    expiresOn: String,
    maxUses: {
      type: Number,
      min: 1,
      validate: (v: number | null) => v == null || Number.isSafeInteger(v),
    },
    perCustomer: {
      type: Number,
      min: 1,
      validate: (v: number | null) => v == null || Number.isSafeInteger(v),
    },
    revision: Number,
    holds: {
      type: [{ _id: false, key: String, customer: String, until: Date }],
      default: undefined,
      select: false,
    },
    serviceIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
      default: undefined,
    },
    discountPaise: { type: Number, min: 0, validate: Number.isSafeInteger },
    status: {
      type: String,
      enum: { values: COUPON_STATUSES, message: "Invalid status." },
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: "coupons",
  },
);

couponSchema.index({ "holds.key": 1 }, { sparse: true });
couponSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, ...safeCoupon } = ret;
    return safeCoupon;
  },
});

const Coupon = mongoose.model<ICoupon, CouponModel>("Coupon", couponSchema);

export default Coupon;
