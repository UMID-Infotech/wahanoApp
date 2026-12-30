import {
  matchesCommercial,
  reviewCommercial,
} from "../services/publicOffers.js";
import { ensurePublicReviewCode } from "./publicLink.js";
import {
  dispatch,
  openOrder,
  matchesPayment,
} from "../finance/paymentController.js";
import { alertAdmin, review, purchase } from "../notifications/business.js";
import express from "express";
import { hasDriverOtp } from "../../middleware/authMiddleware.js";
import { Types } from "mongoose";
import { createHash, randomUUID } from "node:crypto";
import { env } from "../../config/env.js";
import {
  captureRazorpayPayment,
  orderAttempts,
  createRazorpayOrder,
  fetchRazorpayPayment,
  isRazorpayConfigured,
  isValidPaymentSignature,
  PaymentError,
} from "../../integrations/razorpay/razorpayService.js";
import { quote, QuoteError, quoteFailure } from "./quotes.js";
import { Subscription, Plan } from "./models.js";
import Service from "../services/Service.js";
import { account, postCoins, locked } from "../finance/wallet.js";
import {
  Payment,
  Wallet,
  Commission,
  Batch,
  acceptServiceTerms,
  requireTerms,
} from "../finance/models.js";
import { reserve, releaseCoupon } from "../coupons/redemptions.js";
import { findActiveRule } from "../rules/rules.js";
import { commission } from "../rules/policy.js";

export const subscriptions = express.Router();
type Sub = InstanceType<typeof Subscription>;
type Snapshot = Awaited<ReturnType<typeof quote>>["snapshot"];
type Receipt = InstanceType<typeof Payment>;
const duplicate = (e: unknown) => (e as { code?: number })?.code === 11000;
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const conflict = () =>
  new QuoteError(
    "Checkout changed or already in progress. Refresh your subscriptions.",
  );
const unlock = async (id: Types.ObjectId) => {
  await Wallet.updateOne(
    { hold: id },
    { $unset: { hold: 1, reserved: 1, holdUntil: 1 } },
  );
  await releaseCoupon(String(id));
};
export async function cancel(id: Types.ObjectId, status = "cancelled") {
  const result = await Subscription.updateOne(
    { _id: id, status: "pending", settlingAt: null, verifyingUntil: null },
    { $set: { status }, $unset: { pendingDriver: 1 } },
  );
  if (result.modifiedCount) {
    const changed = await Payment.updateOne(
      { _id: id, status: "pending" },
      { status },
    );
    if (status === "failed" && changed.modifiedCount)
      await alertAdmin(
        "payment.failed",
        String(id),
        "Payment failed",
        "Payments · Order " + id,
        review,
      );
    await unlock(id);
  }
}
async function assignCommission(p: Receipt, at: Date) {
  if (!p.partner || !p.amountPaise) return 0;
  const rule = await findActiveRule("commission", "REVIEW_RATING", at);
  if (!rule) return 0;
  const month = new Date(+at + 19800000).toISOString().slice(0, 7);
  const filter = { partner: p.partner, month };
  for (let attempt = 0; attempt < 10; attempt++) {
    const existing = await Commission.findOne({
      payment: p._id,
      partner: p.partner,
    });
    if (existing) return existing.amountPaise;
    const last = await Commission.findOne(filter).sort({ ordinal: -1 });
    const previous = await Commission.findOne({
      ...filter,
      reviewOrdinal: { $exists: true },
    }).sort({ reviewOrdinal: -1 });
    const reviewOrdinal = (previous?.reviewOrdinal ?? 0) + 1;
    const amountPaise = commission(
      rule.values,
      p.source === "franchise",
      reviewOrdinal,
    );
    try {
      await Commission.create({
        ...filter,
        payment: p._id,
        amountPaise,
        reviewOrdinal,
        ordinal: (last?.ordinal ?? 0) + 1,
        rules: rule.id,
        status: "pending",
      });
      return amountPaise;
    } catch (e) {
      if (!duplicate(e)) throw e;
    }
  }
  throw conflict();
}
// Keep the driver lock until the wallet, commission and validity are all durable.
async function finish(sub: Sub, p: Receipt, paymentId?: string) {
  if (
    String(p.subscription) !== String(sub._id) ||
    String(p.service) !== String(sub.checkout?.service) ||
    String(sub.driver) !== String(p.driver)
  )
    throw conflict();
  return dispatch(p, {
    subscription: () => activateSubscription(sub, p, paymentId),
  });
}
async function activateSubscription(sub: Sub, p: Receipt, paymentId?: string) {
  const id = sub._id,
    driver = sub.driver,
    s = sub.checkout as Snapshot;
  const claimed = await Subscription.findOneAndUpdate(
    { _id: id, status: "pending", settlingAt: null },
    { $set: { settlingAt: new Date() } },
    { returnDocument: "after" },
  );
  const at = claimed?.settlingAt ?? sub.settlingAt;
  if (!at) throw conflict();
  const wallet = await account(driver);
  if (s.allocations.length) {
    const held = await Wallet.updateOne(
      { _id: wallet._id, $or: [{ hold: id }, { hold: null }] },
      { $set: { hold: id }, $unset: { holdUntil: 1 } },
    );
    if (!held.matchedCount) throw conflict();
  }
  if (paymentId) {
    if (p.paymentId && p.paymentId !== paymentId) throw conflict();
    p.paymentId = paymentId;
    p.verifiedAt = at;
    p.status = "successful";
  } else {
    if (p.amountPaise) throw conflict();
    p.status = "free";
  }
  await p.save();
  await postCoins({ ...s, _id: id }, wallet, at, !!paymentId);
  p.commissionPaise = await assignCommission(p, at);
  await p.save();
  const startsAt = await grantSubscription(id, driver, at, s.terms.days);
  await unlock(id);
  await purchase(
    String(id),
    review,
    p.amountPaise,
    p.commissionPaise,
    !!paymentId,
  );
  await alertAdmin(
    "subscription.started",
    String(id),
    startsAt > new Date() ? "Subscription scheduled" : "Subscription activated",
    "Subscription " +
      id +
      " · Start " +
      startsAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) +
      " IST",
    review,
  );
}
function failure(e: unknown, res: express.Response) {
  if (duplicate(e)) {
    res
      .status(409)
      .json({ message: "Another checkout exists. Refresh subscriptions." });
    return;
  }
  if (e instanceof PaymentError) {
    res.status(502).json({
      message:
        "Gateway unavailable. Check your payment status before retrying.",
    });
    return;
  }
  quoteFailure(e, res);
}
subscriptions.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
subscriptions.get("/", async (req, res) => {
  const driver = req.user!._id;
  const service = await Service.findOne({
    code: "REVIEW_RATING",
    isActive: true,
    comingSoon: { $ne: true },
    purchaseEnabled: true,
  });
  const plans = service
    ? await Plan.find({ service: service._id, active: true })
        .select("name days pricePaise gstPercent features benefits")
        .sort({ days: 1 })
    : [];
  const items = await Subscription.find({ driver })
    .sort({ _id: -1 })
    .select("plan terms.name status startsAt endsAt expires settlingAt")
    .populate("plan", "name")
    .lean();
  const payments = await Payment.find({
    driver,
    subscription: { $in: items.map((i) => i._id) },
  })
    .select("subscription status amountPaise orderId paymentId verifiedAt")
    .lean();
  res.json({
    plans: service
      ? plans
          .filter((plan) => matchesCommercial(service, plan._id))
          .map((plan) => reviewCommercial(service, plan.toObject()))
      : [],
    items: items.map((i) => ({
      ...i,
      status:
        i.status === "active"
          ? i.endsAt && i.endsAt <= new Date()
            ? "expired"
            : i.startsAt && i.startsAt > new Date()
              ? "scheduled"
              : "active"
          : i.status,
      payment: payments.find((p) => String(p.subscription) === String(i._id)),
    })),
  });
});
subscriptions.post("/preview", async (req, res) => {
  if (!hasDriverOtp(res)) return;
  try {
    res.json({
      ...(await quote(req.user!.id, req.body?.plan, req.body?.coupon)).summary,
      requestKey: randomUUID(),
    });
  } catch (e) {
    failure(e, res);
  }
});
subscriptions.post("/order", requireTerms, async (req, res) => {
  if (!acceptServiceTerms(req, res, "REVIEW_RATING")) return;
  const driver = req.user!._id;
  const { requestKey, plan, coupon, version } = req.body ?? {};
  let created: Sub | undefined;
  try {
    if (typeof requestKey !== "string" || !/^[a-f0-9-]{36}$/i.test(requestKey))
      throw conflict();
    const key = hash(String(driver) + ":" + requestKey);
    const prior = await Subscription.findOne({
      requestKey: key,
      driver,
    }).select("+checkout");
    if (prior) {
      if (String(prior.plan) !== plan) throw conflict();
      const receipt = await Payment.findById(prior._id);
      if (prior.status === "active") {
        res.json({ activated: true });
        return;
      }
      if (
        prior.status === "pending" &&
        receipt &&
        !receipt.amountPaise &&
        prior.settlingAt
      ) {
        await finish(prior, receipt);
        res.json({ activated: true });
        return;
      }
      throw conflict();
    }
    if (!hasDriverOtp(res)) return;
    const stale = await Subscription.findOne({
      pendingDriver: driver,
      expires: { $lte: new Date() },
      settlingAt: null,
    });
    if (stale) {
      const original = await Payment.findOne({
        _id: stale._id,
        driver,
        gateway: "razorpay",
      });
      if (
        original &&
        (original.status === "successful" ||
          (await orderAttempts(original.orderId)).some(
            (a) => a.status !== "failed",
          ))
      )
        throw new QuoteError(
          "Check the earlier order in Payment History before starting another purchase.",
        );
      await cancel(stale._id);
    }
    const {
      snapshot: s,
      summary,
      phone,
    } = await quote(String(driver), plan, coupon);
    if (version !== summary.version) throw conflict();
    if (summary.total && !isRazorpayConfigured()) {
      res.status(503).json({
        message: "Online checkout is unavailable in this environment.",
      });
      return;
    }
    const expires = new Date(Date.now() + 900000);
    const sub = await Subscription.create({
      driver,
      plan,
      terms: s.terms,
      discountPercent: s.percent,
      requestKey: key,
      pendingDriver: driver,
      expires,
      status: "pending",
      checkout: s,
      couponId: s.referral?.id,
      couponCode: s.referral?.code,
      customerHash: phone ? hash(phone) : undefined,
    });
    created = sub;
    const id = sub._id;
    if (s.allocations.length) {
      const wallet = await account(driver);
      if (
        locked(wallet, new Date()) ||
        !(
          await Wallet.updateOne(
            {
              _id: wallet._id,
              $or: [{ hold: null }, { holdUntil: { $lte: new Date() } }],
            },
            {
              $set: {
                hold: id,
                holdUntil: expires,
                reserved: summary.walletPaise / s.rate,
              },
            },
          )
        ).modifiedCount
      )
        throw conflict();
      for (const a of s.allocations)
        if (
          !(await Batch.exists({
            _id: a.batch,
            wallet: wallet._id,
            remaining: { $gte: a.coins },
          }))
        )
          throw conflict();
    }
    if (s.referral) await reserve(s.referral.id, phone!, String(id));
    const order = summary.total
      ? await openOrder(
          { subscription: id },
          {
            amountInPaise: summary.total,
            receipt: "rev_" + id,
          },
          createRazorpayOrder,
        )
      : null;
    if (
      summary.total &&
      (!order ||
        !order.id ||
        order.currency !== "INR" ||
        order.amount !== summary.total)
    )
      throw new PaymentError();
    const p = await Payment.create({
      termsAcceptances: [res.locals.termsAcceptance],
      _id: id,
      subscription: id,
      driver,
      service: s.service,
      rules: s.rules,
      partner: s.referral?.partner,
      source: s.referral?.source ?? "direct",
      status: "pending",
      pricePaise: summary.price,
      discountPaise: summary.reduction,
      taxPaise: summary.tax,
      walletPaise: summary.walletPaise,
      amountPaise: summary.total,
      costPaise: s.terms.costPaise,
      commissionPaise: 0,
      recoveryAt: order ? new Date(Date.now() + 30000) : undefined,
      orderId: order?.id ?? "review_free_" + id,
      gateway: order ? "razorpay" : "wallet",
    });
    if (!order) {
      await finish(sub, p);
      res.json({ activated: true });
      return;
    }
    res.json({
      orderId: order.id,
      keyId: env.RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: "INR",
    });
  } catch (e) {
    if (created) await cancel(created._id, "failed");
    failure(e, res);
  }
});
subscriptions.post("/dismiss", async (req, res) => {
  const { orderId } = req.body ?? {};
  if (typeof orderId !== "string") {
    res.sendStatus(400);
    return;
  }
  const p = await Payment.findOne({
    driver: req.user!._id,
    orderId,
    status: "pending",
    subscription: { $ne: null },
    request: null,
    application: null,
  });
  if (
    p?.subscription &&
    String(p.subscription) === String(p._id) &&
    p.gateway === "razorpay"
  ) {
    const failedId = req.body?.paymentId;
    if (typeof failedId === "string" && failedId) {
      try {
        const payment = await fetchRazorpayPayment(failedId);
        if (
          payment.id === failedId &&
          payment.order_id === orderId &&
          payment.status === "failed" &&
          payment.amount === p.amountPaise &&
          payment.currency === "INR"
        )
          await cancel(p.subscription, "failed");
      } catch (e) {
        failure(e, res);
        return;
      }
    } // Closing a window is not proof of failure.
  }
  const released = Boolean(
    p &&
    (await Payment.exists({
      _id: p._id,
      status: { $in: ["failed", "cancelled"] },
    })),
  );
  res.json({ success: true, released });
});
subscriptions.post("/verify", async (req, res) => {
  const {
    razorpayOrderId: orderId,
    razorpayPaymentId: paymentId,
    razorpaySignature: signature,
  } = req.body ?? {};
  const driver = req.user!._id;
  try {
    if (
      typeof orderId !== "string" ||
      typeof paymentId !== "string" ||
      typeof signature !== "string" ||
      !isValidPaymentSignature(orderId, paymentId, signature)
    ) {
      res.status(400).json({ message: "Invalid payment signature." });
      return;
    }
    await settleReview(driver, orderId, paymentId);
    res.json({ activated: true });
  } catch (e) {
    failure(e, res);
  }
});

export async function settleReview(
  driver: Types.ObjectId,
  orderId: string,
  paymentId: string,
) {
  let lease: Sub | null = null;
  try {
    const p = await Payment.findOne({
      driver,
      orderId,
      subscription: { $ne: null },
      request: null,
      application: null,
      gateway: "razorpay",
    });
    if (
      !p ||
      !p.amountPaise ||
      !p.subscription ||
      String(p.subscription) !== String(p._id)
    )
      throw conflict();
    const row = await Subscription.findOne({ _id: p.subscription, driver });
    if (!row) throw conflict();
    if (row.status === "active" || row.status === "expired") {
      if (p.paymentId !== paymentId) throw conflict();

      return;
    }
    lease = await Subscription.findOneAndUpdate(
      {
        _id: row._id,
        status: { $in: ["pending", "failed", "cancelled"] },
        driver,
        $or: [
          { verifyingUntil: null },
          { verifyingUntil: { $lt: new Date() } },
        ],
      },
      { $set: { verifyingUntil: new Date(Date.now() + 120000) } },
      { returnDocument: "after" },
    ).select("+checkout");
    if (!lease || String(lease.checkout?.service) !== String(p.service))
      throw conflict();
    let payment = await fetchRazorpayPayment(paymentId);
    const matches = () =>
      matchesPayment(payment, paymentId, orderId, p.amountPaise);
    if (!matches() || payment.amount_refunded || payment.status === "refunded")
      throw new QuoteError("Payment details do not match this order.");
    if (payment.status === "failed" && !lease.settlingAt) {
      await Subscription.updateOne(
        { _id: row._id },
        { $unset: { verifyingUntil: 1 } },
      );
      await cancel(row._id, "failed");
      throw new QuoteError("Payment failed.");
    }
    if (
      payment.status === "authorized" &&
      lease.status === "pending" &&
      lease.expires &&
      lease.expires > new Date()
    )
      payment = await captureRazorpayPayment(paymentId, p.amountPaise);
    if (!matches() || payment.amount_refunded || payment.status !== "captured")
      throw new QuoteError("Payment has not been confirmed.");
    if (lease.status !== "pending")
      await Subscription.updateOne(
        { _id: row._id },
        { $set: { pendingDriver: driver, status: "pending" } },
      );
    await finish(lease, p, paymentId);
  } catch (e) {
    // Release before responding so an immediate corrected retry can acquire the lease.
    if (lease)
      await Subscription.updateOne(
        { _id: lease._id, verifyingUntil: lease.verifyingUntil },
        { $unset: { verifyingUntil: 1 } },
      );
    throw e;
  }
}

export async function grantSubscription(
  id: Sub["_id"],
  driver: Sub["driver"],
  at: Date,
  days: number,
) {
  const previous = await Subscription.findOne({
    driver,
    status: { $in: ["active", "expired"] },
    endsAt: { $ne: null },
  }).sort({ endsAt: -1 });
  const startsAt = new Date(Math.max(+at, previous?.endsAt?.getTime() ?? 0));
  const endsAt = new Date(+startsAt + days * 86400000);
  await Subscription.updateOne(
    { _id: id, status: "pending" },
    {
      $set: { startsAt, endsAt, status: "active", previous: previous?._id },
      $unset: { pendingDriver: 1, verifyingUntil: 1 },
    },
  );
  await ensurePublicReviewCode(driver).catch(() =>
    console.warn("Public driver link will be provisioned on profile read."),
  );
  return startsAt;
}
