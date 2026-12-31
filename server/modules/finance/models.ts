import { acceptanceSchema, latestTerms } from "../operations/models.js";
import { Schema, model } from "mongoose";
import {
  choice,
  count,
  date,
  ref,
  label,
  driver,
  service,
} from "../operations/fields.js";
const timestamps = { timestamps: true } as const;
// All currency fields in the new ledger are integer paise. Legacy application fields stay in INR.
const payment = ref("PaymentTransaction");
const rules = ref("BusinessRule");
const partner = ref("User");
export const Payment = model(
  "PaymentTransaction",
  new Schema(
    {
      recoveryAt: { type: Date, select: false, index: { sparse: true } },
      recoveryUntil: { type: Date, select: false },
      checkedAt: { type: Date, select: false },
      termsAcceptances: { type: [acceptanceSchema], default: undefined },
      driver,
      service,
      source: choice("direct", "agent", "franchise"),
      partner: ref("User", false),
      rules,
      application: ref("SafarSurakshaApplication", false),
      subscription: ref("DriverSubscription", false),
      request: ref("PaymentRequest", false),
      gateway: choice("razorpay", "wallet"),
      orderId: { ...label, unique: true },
      paymentId: { type: String, unique: true, sparse: true },
      status: choice("successful", "pending", "failed", "free", "cancelled"),
      verifiedAt: Date,
      pricePaise: count(),
      discountPaise: count(),
      taxPaise: count(),
      walletPaise: count(),
      amountPaise: count(),
      // Older Safar applications can settle before their historical cost is known.
      costPaise: {
        ...count(),
        required: function (this: { application?: unknown }) {
          return !this.application;
        },
      },
      commissionPaise: count(),
    },
    timestamps,
  )
    .pre("validate", function () {
      if (
        this.pricePaise -
          this.discountPaise +
          this.taxPaise -
          this.walletPaise !==
        this.amountPaise
      )
        this.invalidate("amountPaise", "Amount must match the price breakdown");
      if (
        this.status === "successful" &&
        (!this.verifiedAt || !this.paymentId || !this.amountPaise)
      )
        this.invalidate(
          "status",
          "A paid transaction needs verification and a positive amount",
        );
      if (this.status === "free" && this.amountPaise !== 0)
        this.invalidate("amountPaise", "Free orders have zero due");
      if (
        this.commissionPaise &&
        (this.status !== "successful" || !this.partner)
      )
        this.invalidate(
          "commissionPaise",
          "Commission requires a verified partner sale",
        );
    })
    .index({ driver: 1, createdAt: -1 })
    .index({ service: 1, status: 1, createdAt: -1 })
    .index({ application: 1 })
    .index({ partner: 1, verifiedAt: 1 }),
);
export const Request = model(
  "PaymentRequest",
  new Schema(
    {
      driver,
      service,
      costPaise: Number,
      marginPaise: Number,
      marginRate: Number,
      amountPaise: count(1),
      purpose: label,
      instructions: String,
      status: choice("pending", "paid", "failed", "cancelled"),
      combo: { type: Schema.Types.Mixed, select: false },
      comboValidityDays: Number,
      activatingUntil: Date,
      comboCoupon: {
        type: new Schema(
          {
            couponId: ref("Coupon"),
            code: String,
            serviceCode: String,
            partner: ref("User", false),
            source: String,
            discountPaise: count(),
            customerHash: String,
          },
          { _id: false },
        ),
        default: undefined,
        select: false,
      },
      comboPending: { type: [String], default: undefined },
      requestedBy: ref("User"),
      requestKey: { type: String, unique: true, sparse: true },
      orderingUntil: Date,
      capturingUntil: Date,
      orderReady: Boolean,
      history: [
        {
          status: String,
          at: Date,
          actor: ref("User", false),
          note: String,
          paymentId: String,
          orderId: String,
        },
      ],
    },
    timestamps,
  ).index({ driver: 1, status: 1 }),
);
export const Commission = model(
  "Commission",
  new Schema(
    {
      payment,
      partner,
      rules,
      month: { ...label, match: /^\d{4}-\d{2}$/ },
      ordinal: count(1),
      reviewOrdinal: Number,
      sharedRole: String,
      saleNumber: Number,
      appliedTarget: Number,
      amountPaise: count(),
      status: choice("pending", "paid"),
      withdrawal: ref("Withdrawal", false),
    },
    timestamps,
  )
    .index({ payment: 1, partner: 1 }, { unique: true })
    .index(
      { partner: 1, month: 1, reviewOrdinal: 1 },
      {
        unique: true,
        partialFilterExpression: { reviewOrdinal: { $exists: true } },
      },
    )
    .index({ partner: 1, month: 1, ordinal: 1 }, { unique: true }),
);
export const Wallet = model(
  "Wallet",
  new Schema(
    {
      driver: { ...driver, unique: true },
      unused: count(),
      hold: Schema.Types.ObjectId,
      holdUntil: Date,
      reserved: Number,
      applied: {
        type: [Schema.Types.ObjectId],
        select: false,
        default: undefined,
      },
    },
    timestamps,
  ),
);
const wallet = ref("Wallet");
const batch = new Schema(
  {
    wallet,
    payment: { ...payment, unique: true },
    rules,
    issued: count(1),
    remaining: count(),
    unlockAt: date,
    expiresAt: Date,
    redeemedBy: {
      type: [Schema.Types.ObjectId],
      select: false,
      default: undefined,
    },
  },
  timestamps,
);
batch.pre("validate", function () {
  if (this.remaining > this.issued)
    this.invalidate("remaining", "Balance exceeds issued coins");
});
export const Batch = model(
  "CoinBatch",
  batch.index({ wallet: 1, unlockAt: 1 }),
);
export const Ledger = model(
  "WalletTransaction",
  new Schema(
    {
      wallet,
      payment,
      batch: ref("CoinBatch"),
      kind: choice("credit", "redeem"),
      coins: count(1),
      coinPaise: count(1),
    },
    timestamps,
  )
    .index({ payment: 1, batch: 1, kind: 1 }, { unique: true })
    .index({ wallet: 1, createdAt: -1 }),
);

export const requireTerms: import("express").RequestHandler = async (
  req,
  res,
  next,
) => {
  const claim = req.body?.termsAcceptance;
  const current = await latestTerms();
  if (!current?.en?.trim()) {
    res
      .status(412)
      .json({ message: "Global terms are unavailable. Payment cannot start." });
    return;
  }
  const locale = claim?.locale;
  if (
    claim?.accepted !== true ||
    claim.version !== current._id ||
    (locale !== "en" && locale !== "hi" && locale !== "hinglish") ||
    !current[locale as "en" | "hi" | "hinglish"]?.trim()
  ) {
    res.status(412).json({
      message: "Read and accept the latest Terms & Conditions before paying.",
    });
    return;
  }
  res.locals.serviceTerms = current.serviceTerms;
  res.locals.termsAcceptance = {
    version: current._id,
    locale,
    acceptedAt: new Date(),
  };
  next();
};

/** Resolve the optional policy from the same revision as the global consent. */
export function acceptServiceTerms(
  req: import("express").Request,
  res: import("express").Response,
  service: string,
) {
  const policy = res.locals.serviceTerms?.find(
    (p: { serviceId: string; code: string; active: boolean }) =>
      p.active && (p.serviceId === service || p.code === service),
  );
  const claim = req.body.termsAcceptance;
  if (!policy?.en?.trim() && claim.serviceId === undefined) return true;
  if (!policy?.en?.trim() || claim.serviceId !== policy.serviceId) {
    res.status(412).json({
      message: "Refresh and accept the terms for this service before paying.",
    });
    return false;
  }
  Object.assign(res.locals.termsAcceptance, {
    serviceId: policy.serviceId,
    serviceLocale: policy[claim.locale]?.trim() ? claim.locale : "en",
  });
  return true;
}
