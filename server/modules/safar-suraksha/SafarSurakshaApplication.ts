import { acceptanceSchema } from "../operations/models.js";
import { collections } from "../../config/safarSurakshaCollections.js";
//
// One document per completed "Buy Plan" checkout (/safar-suraksha/:slug/apply).
// Stored in the "safar_suraksha_applications" collection.
//
//   driver   -> name / email / phone from step 1. The licence, Aadhaar and PAN numbers are
//               added in the last step, right after the payment (empty until then)
//   plan     -> a snapshot of the selected plan (name / price at the time of ordering)
//   coupon   -> the agent referral coupon used (if any): which agent it belongs to and the
//               commission that agent earns from this order
//   subtotalAmount / gstPercent / gstAmount / totalAmount -> price breakdown. GST is charged on
//               the plan price after the coupon discount; totalAmount = that price + GST, which
//               is exactly what the driver pays (always worked out on the server)
//   status   -> "pending" until payment / verification is handled by the team

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

export const APPLICATION_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

// Progress of copying the driver to the Lawyered platform (see services/lawyeredService.ts)
export const LAWYERED_SYNC_STATUSES = [
  "pending", // not tried yet
  "in_progress", // a request is running right now
  "synced", // registered on Lawyered
  "failed", // Lawyered said no / was unreachable (can be retried)
  "skipped", // not sent on purpose (not configured, or no Lawyered plan for this Wahano plan)
] as const;

export type LawyeredSyncStatus = (typeof LAWYERED_SYNC_STATUSES)[number];

// "businessType" values Lawyered's Register Subscriber API is known to accept. Keep in sync with
// BUSINESS_TYPES in apps/web/src/features/website/safar-suraksha/checkout/validation.ts (the website's dropdown).
export const BUSINESS_TYPES = ["individual"] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const DRIVER_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  PART_NAME_MAX: 50, // first name / last name, each
  BUSINESS_NAME_MIN: 2,
  BUSINESS_NAME_MAX: 100,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 72, // bcrypt only uses the first 72 bytes
});

// 10-digit Indian mobile number (starts with 6-9)
export const PHONE_PATTERN = /^[6-9]\d{9}$/;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Indian driving licence, e.g. UP1120240001234 (spaces / hyphens are removed before checking)
export const LICENSE_PATTERN = /^[A-Z]{2}\d{2}[A-Z0-9]{7,13}$/;

// Aadhaar: 12 digits, never starting with 0 or 1
export const AADHAAR_PATTERN = /^[2-9]\d{11}$/;

// PAN: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)
export const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]$/;

export interface ISafarSurakshaApplication {
  freeKey?: string;
  termsAcceptance?: {
    version: number;
    locale: "en" | "hi" | "hinglish";
    acceptedAt: Date;
  };
  walletCheckout?: Types.ObjectId;
  walletDiscountPaise?: number;
  activatedAt?: Date;
  expiresAt?: Date;
  applicationNumber: string;
  user: Types.ObjectId | null; // the driver's account (role "driver") in the users collection
  driver: {
    name: string; // "firstName lastName" (kept so lists, payments and the driver account keep working)
    firstName: string; // the 6 fields of Lawyered's Register Subscriber API
    lastName: string;
    email: string;
    phone: string;
    businessName: string;
    businessType: string;
    // Legacy: the website no longer asks for these. Old applications may still have them.
    licenseNumber: string;
    aadhaarNumber: string;
    panNumber: string;
  };
  plan: {
    planId: Types.ObjectId;
    providerPlanId?: number;
    slug: string;
    name: string;
    providerName: string;
    priceAmount: number;
    pricePeriod: string;
    validityDays?: number;
    purchaseCostPaise?: number;
  };
  commissionOrdinal?: number;
  commissionVersion?: number;
  commissionRole?: string;
  commissionMonth?: string;
  coupon: {
    code: string;
    couponId: Types.ObjectId;
    agent: Types.ObjectId | null; // the agent who earns the commission (null for admin coupons)
    commissionAmount: number;
    discountAmount: number; // rupees taken off the plan price for the driver
  } | null;
  payment: {
    provider: "razorpay";
    orderId: string;
    paymentId: string;
    amount: number; // rupees actually paid
    paidAt: Date;
  } | null;
  subtotalAmount: number; // plan price (without GST) before any coupon
  gstPercent: number; // GST rate used for this order
  gstAmount: number; // GST in rupees, charged on (subtotal - coupon discount)
  totalAmount: number; // what the driver pays: (subtotal - coupon discount) + GST
  lawyered: {
    hasSubscription?: boolean;
    status: LawyeredSyncStatus;
    userId: string; // Lawyered "userId" returned by Register Subscriber
    planId: number | null; // Lawyered planId the subscriber was activated on
    attempts: number;
    lastAttemptAt: Date | null;
    syncedAt: Date | null;
    error: string; // last failure / skip reason (empty when synced)
  };
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type SafarSurakshaApplicationModel = Model<ISafarSurakshaApplication>;

export type SafarSurakshaApplicationDocument =
  HydratedDocument<ISafarSurakshaApplication>;

const safarSurakshaApplicationSchema = new mongoose.Schema<
  ISafarSurakshaApplication,
  SafarSurakshaApplicationModel
>(
  {
    termsAcceptance: acceptanceSchema,
    commissionOrdinal: Number,
    commissionVersion: Number,
    commissionRole: String,
    commissionMonth: String,
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    driver: {
      name: {
        type: String,
        required: [true, "Name is required."],
        trim: true,
        minlength: DRIVER_LIMITS.NAME_MIN,
        maxlength: DRIVER_LIMITS.NAME_MAX,
      },
      email: {
        type: String,
        required: [true, "Email is required."],
        trim: true,
        lowercase: true,
        maxlength: DRIVER_LIMITS.EMAIL_MAX,
        match: [EMAIL_PATTERN, "Enter a valid email address."],
      },
      phone: {
        type: String,
        required: [true, "Contact number is required."],
        trim: true,
        match: [PHONE_PATTERN, "Enter a valid 10-digit mobile number."],
        index: true,
      },
      // Lawyered Register Subscriber fields. Empty on applications made before they were asked
      // (Lawyered then gets the name split into first / last, see lawyeredService.ts).
      firstName: {
        type: String,
        trim: true,
        default: "",
        maxlength: DRIVER_LIMITS.PART_NAME_MAX,
      },
      lastName: {
        type: String,
        trim: true,
        default: "",
        maxlength: DRIVER_LIMITS.PART_NAME_MAX,
      },
      businessName: {
        type: String,
        trim: true,
        default: "",
        maxlength: DRIVER_LIMITS.BUSINESS_NAME_MAX,
      },
      businessType: {
        type: String,
        trim: true,
        lowercase: true,
        default: "individual",
      },
      // Legacy: no longer asked on the website (old applications may have them). The patterns
      // only run on a filled value.
      licenseNumber: {
        type: String,
        trim: true,
        uppercase: true,
        default: "",
        match: [LICENSE_PATTERN, "Enter a valid driving licence number."],
      },
      aadhaarNumber: {
        type: String,
        trim: true,
        default: "",
        match: [AADHAAR_PATTERN, "Enter a valid 12-digit Aadhaar number."],
      },
      panNumber: {
        type: String,
        trim: true,
        uppercase: true,
        default: "",
        match: [PAN_PATTERN, "Enter a valid PAN number."],
      },
    },

    plan: {
      providerPlanId: {
        type: Number,
        min: 1,
        validate: Number.isSafeInteger,
        immutable: true,
      },
      planId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SafarSurakshaPlan",
        required: true,
      },
      slug: { type: String, required: true, trim: true },
      name: { type: String, required: true, trim: true },
      providerName: { type: String, required: true, trim: true },
      priceAmount: { type: Number, required: true, min: 0 },
      validityDays: Number,
      purchaseCostPaise: { type: Number, select: false },
      pricePeriod: { type: String, required: true, trim: true },
    },

    coupon: {
      type: new mongoose.Schema(
        {
          code: { type: String, required: true, trim: true, uppercase: true },
          couponId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Coupon",
            required: true,
          },
          agent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
          },
          commissionAmount: { type: Number, required: true, min: 0 },
          discountAmount: { type: Number, default: 0, min: 0 },
        },
        { _id: false },
      ),
      default: null,
    },

    payment: {
      type: new mongoose.Schema(
        {
          provider: { type: String, enum: ["razorpay"], default: "razorpay" },
          orderId: { type: String, required: true, trim: true },
          paymentId: { type: String, required: true, trim: true },
          amount: { type: Number, required: true, min: 0 },
          paidAt: { type: Date, required: true },
        },
        { _id: false },
      ),
      default: null,
    },

    activatedAt: Date,
    expiresAt: Date,
    freeKey: { type: String, unique: true, sparse: true },
    walletCheckout: {
      type: mongoose.Schema.Types.ObjectId,
      unique: true,
      sparse: true,
    },
    walletDiscountPaise: {
      type: Number,
      min: 0,
      validate: Number.isSafeInteger,
    },
    subtotalAmount: { type: Number, default: 0, min: 0 },

    gstPercent: { type: Number, default: 0, min: 0, max: 100 },

    gstAmount: { type: Number, default: 0, min: 0 },

    totalAmount: { type: Number, required: true, min: 0 },

    lawyered: {
      hasSubscription: Boolean,
      status: {
        type: String,
        enum: {
          values: LAWYERED_SYNC_STATUSES,
          message: "Invalid Lawyered sync status.",
        },
        default: "pending",
        index: true,
      },
      userId: { type: String, trim: true, default: "" },
      planId: { type: Number, default: null },
      attempts: { type: Number, default: 0, min: 0 },
      lastAttemptAt: { type: Date, default: null },
      syncedAt: { type: Date, default: null },
      error: { type: String, trim: true, default: "" },
    },

    status: {
      type: String,
      enum: { values: APPLICATION_STATUSES, message: "Invalid status." },
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
    collection: collections.applications,
  },
);

// Used to add up what each agent / coupon has earned
safarSurakshaApplicationSchema.index({ "coupon.agent": 1 });
safarSurakshaApplicationSchema.index({ "coupon.couponId": 1 });

// Resolve concurrent purchases by the same partner without skipping a tier.
safarSurakshaApplicationSchema.index(
  { "coupon.agent": 1, commissionMonth: 1, commissionOrdinal: 1 },
  {
    unique: true,
    partialFilterExpression: { commissionOrdinal: { $type: "number" } },
  },
);
// One gateway payment can only ever create one application (protects against double submits)
safarSurakshaApplicationSchema.index(
  { "payment.paymentId": 1 },
  {
    unique: true,
    partialFilterExpression: { "payment.paymentId": { $type: "string" } },
  },
);

safarSurakshaApplicationSchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, ...safeApplication } = ret;
    return safeApplication;
  },
});

const SafarSurakshaApplication = mongoose.model<
  ISafarSurakshaApplication,
  SafarSurakshaApplicationModel
>("SafarSurakshaApplication", safarSurakshaApplicationSchema);

export default SafarSurakshaApplication;
