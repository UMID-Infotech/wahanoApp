import { acceptanceSchema } from "../operations/models.js";
import { purchase, safar as safarContext } from "../notifications/business.js";
import { releaseCoupon } from "../coupons/redemptions.js";
import { model, Schema, Types } from "mongoose";
import { createHash } from "node:crypto";
import { Wallet, Batch, Ledger, Payment } from "./models.js";
import { activeRules, safar } from "../rules/rules.js";
import { walletQuote, addMonthsIST } from "../rules/policy.js";
import { enqueueEmail } from "../notifications/email.js";
import { settings } from "../notifications/settings.js";
import Service from "../services/Service.js";
import type { SafarSurakshaApplicationDocument } from "../safar-suraksha/SafarSurakshaApplication.js";
import {
  calculateGstAmount,
  roundMoney,
} from "../safar-suraksha/SafarSurakshaPlan.js";
import { toPaise } from "../../integrations/razorpay/razorpayService.js";
import type { PreparedOrder } from "../safar-suraksha/safarSurakshaApplicationController.js";

export class WalletError extends Error {}
// Recovery details are excluded from normal reads and removed on settlement.
const oid = Schema.Types.ObjectId;
export const Checkout = model(
  "WalletCheckout",
  new Schema(
    {
      termsAcceptance: acceptanceSchema,
      driver: oid,
      wallet: oid,
      orderId: { type: String, unique: true, sparse: true },
      outcome: {
        type: String,
        enum: ["failed", "dismissed", "unverified", "order_error"],
      },
      outcomeAt: Date,
      failedPaymentId: String,
      recoveryAt: { type: Date, select: false, index: { sparse: true } },
      recoveryUntil: { type: Date, select: false },
      checkedAt: { type: Date, select: false },
      recoveryDriver: { type: Schema.Types.Mixed, select: false },
      reportToken: { type: String, select: false },
      fingerprint: { type: String, required: true },
      plan: Schema.Types.Mixed,
      coupon: Schema.Types.Mixed,
      partnerRole: String,
      rules: { type: oid, required: true },
      rate: { type: Number, required: true },
      unlockMonths: Number,
      expiryMonths: Number,
      allocations: [
        {
          batch: { type: oid, required: true },
          coins: { type: Number, required: true },
        },
      ],
      credit: { type: Number, required: true },
      discount: { type: Number, required: true },
      gst: { type: Number, required: true },
      total: { type: Number, required: true },
      state: {
        type: String,
        enum: ["open", "processing", "complete", "cancelled"],
        default: "open",
      },
      expires: Date,
    },
    { timestamps: true },
  ),
);
export type Ticket = InstanceType<typeof Checkout>;
export const fingerprint = (
  driver: PreparedOrder["driver"],
  planId: string,
  coupon?: string,
) =>
  createHash("sha256")
    .update(JSON.stringify([driver, planId, coupon ?? ""]))
    .digest("hex");
export const live = (now: Date) => ({
  remaining: { $gt: 0 },
  $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
});
export const locked = (
  w: { hold?: Types.ObjectId | null; holdUntil?: Date | null },
  now: Date,
) => !!w.hold && (!w.holdUntil || w.holdUntil > now);
const conflict = () =>
  new WalletError(
    "Wallet changed or another checkout is in progress. Refresh your total.",
  );
export async function account(driver: Types.ObjectId) {
  await Wallet.init();
  return Wallet.findOneAndUpdate(
    { driver },
    { $setOnInsert: { driver, unused: 0 } },
    { upsert: true, returnDocument: "after" },
  ).orFail();
}
export async function release(key: Types.ObjectId) {
  await Wallet.updateOne(
    { hold: key, holdUntil: { $type: "date" } },
    { $unset: { hold: 1, holdUntil: 1, reserved: 1 } },
  );
  const cancelled = await Checkout.updateOne(
    { _id: key, state: "open" },
    { state: "cancelled" },
  );
  if (cancelled.modifiedCount) await releaseCoupon(String(key));
}
export async function calculate(
  order: PreparedOrder,
  owner: string | undefined,
  commit: boolean,
  expected?: unknown,
) {
  const rules = await activeRules("wallet");
  const rate = rules.values;
  const id = new Types.ObjectId(),
    now = new Date(),
    expires = new Date(+now + 15 * 60000);
  const driver = order.existingUser?._id;
  const redeem = owner && String(driver) === owner && rate.autoRedeem;
  const wallet = redeem && driver ? await account(driver) : null;
  let held = false;
  try {
    if (wallet && commit) {
      const acquired = await Wallet.updateOne(
        {
          _id: wallet._id,
          $or: [{ hold: null }, { holdUntil: { $lte: now } }],
        },
        { $set: { hold: id, holdUntil: expires, reserved: 0 } },
      );
      if (!acquired.modifiedCount) throw conflict();
      held = true;
    }
    const batches = wallet
      ? await Batch.find({
          wallet: wallet._id,
          ...live(now),
          unlockAt: { $lte: now },
        }).sort({ unlockAt: 1, _id: 1 })
      : [];
    const available = batches.reduce((n, b) => n + b.remaining, 0);
    if (wallet && available > wallet.unused) throw conflict();
    const price = toPaise(order.subtotalAmount),
      coupon = toPaise(order.couponSnapshot?.discountAmount ?? 0);
    const quote = walletQuote(rate, price, coupon, available, now);
    const discount = quote.spent * rate.coinPaise,
      net = (price - coupon - discount) / 100;
    const gst = calculateGstAmount(net, order.gstPercent),
      total = roundMoney(net + gst);
    const hash = fingerprint(
      order.driver,
      String(order.plan._id),
      order.couponSnapshot?.code,
    );
    const version = createHash("sha256")
      .update(
        JSON.stringify([
          hash,
          rules.version,
          price,
          coupon,
          discount,
          gst,
          total,
        ]),
      )
      .digest("hex");
    const result = {
      version,
      spent: quote.spent,
      discount,
      credit: quote.credit,
      gst,
      total,
    };
    if (!commit) return { result };
    if (
      (expected !== undefined && expected !== version) ||
      (discount > 0 && !expected)
    )
      throw conflict();
    if (!total && !discount) {
      if (held) await release(id);
      return { result };
    }
    let left = quote.spent;
    const allocations = [];
    for (const b of batches) {
      if (!left) break;
      const coins = Math.min(b.remaining, left);
      allocations.push({ batch: b._id, coins });
      left -= coins;
    }
    if (held && !quote.spent) {
      await release(id);
      held = false;
    }
    if (held)
      await Wallet.updateOne({ hold: id }, { reserved: quote.spent }).orFail();
    const ticket = await Checkout.create({
      termsAcceptance: order.termsAcceptance,
      _id: id,
      driver,
      wallet: held ? wallet?._id : undefined,
      expires,
      fingerprint: hash,
      plan: {
        _id: order.plan._id,
        slug: order.plan.slug,
        providerPlanId: order.plan.providerPlanId,
        serviceCode: "SAFAR_SURAKSHA",
        name: { en: order.plan.name.en },
        provider: { name: order.plan.provider.name },
        price: order.plan.price,
        validityDays: order.plan.validityDays,
        purchaseCostPaise: order.plan.purchaseCostPaise,
      },
      coupon: order.couponSnapshot,
      partnerRole: order.partnerRole,
      rules: rules.id,
      rate: rate.coinPaise,
      unlockMonths: rate.unlockMonths,
      expiryMonths: rate.expiryMonths,
      allocations,
      credit: quote.credit,
      discount,
      gst,
      total,
    });
    return { result, ticket };
  } catch (error) {
    if (held) await release(id);
    throw error;
  }
}
// Convert a temporary reservation into a non-expiring, retryable settlement.
export async function claim(t: Ticket) {
  if (t.state === "complete") return;
  if (t.wallet) {
    const result = await Wallet.updateOne(
      { _id: t.wallet, hold: t._id },
      { $unset: { holdUntil: 1 } },
    );
    if (!result.matchedCount) {
      // Only a verified gateway payment can recover a timed-out reservation.
      if (!t.total) throw conflict();
      const reacquired = await Wallet.updateOne(
        { _id: t.wallet, hold: null },
        { $set: { hold: t._id, reserved: t.discount / t.rate } },
      );
      if (!reacquired.modifiedCount) throw conflict();
      const available = await Batch.countDocuments({
        wallet: t.wallet,
        $or: t.allocations.map((a) => ({
          _id: a.batch,
          remaining: { $gte: a.coins },
        })),
      });
      if (available !== t.allocations.length) {
        await Wallet.updateOne(
          { hold: t._id },
          { $unset: { hold: 1, reserved: 1 } },
        );
        throw new WalletError(
          "Payment received after the reserved coins were spent. Contact support with the payment ID.",
        );
      }
    }
  }
  await Checkout.updateOne(
    { _id: t._id, state: { $in: ["open", "processing", "cancelled"] } },
    { state: "processing" },
  );
}
export async function settle(t: Ticket, app: SafarSurakshaApplicationDocument) {
  if (t.state === "complete") {
    await Wallet.updateOne(
      { hold: t._id },
      { $unset: { hold: 1, reserved: 1, holdUntil: 1 } },
    );
    return;
  }
  if (
    !app.user ||
    String(app.walletCheckout) !== String(t._id) ||
    app.totalAmount !== t.total ||
    (t.driver && String(t.driver) !== String(app.user))
  )
    throw new WalletError("Wallet reconciliation required. Contact support.");
  const wallet = await account(app.user);
  const at = app.payment?.paidAt ?? app.createdAt;
  const service = await Service.findOne({ code: safar }).select("_id").orFail();
  const partner = app.coupon?.agent;
  const receipt = {
    termsAcceptances: app.termsAcceptance ? [app.termsAcceptance] : undefined,
    _id: t._id,
    driver: app.user,
    service: service._id,
    application: app._id,
    partner: partner ?? undefined,
    source: partner
      ? app.commissionRole === "on_role_agent"
        ? "agent"
        : "franchise"
      : "direct",
    rules: t.rules,
    gateway: app.payment ? "razorpay" : "wallet",
    orderId: app.payment?.orderId ?? "wallet_" + t.id,
    paymentId: app.payment?.paymentId ?? undefined,
    status: app.payment ? "successful" : "free",
    verifiedAt: app.payment ? at : undefined,
    pricePaise: toPaise(app.subtotalAmount),
    discountPaise: toPaise(app.coupon?.discountAmount ?? 0),
    taxPaise: toPaise(t.gst),
    walletPaise: t.discount,
    amountPaise: toPaise(t.total),
    costPaise: app.plan.purchaseCostPaise ?? t.plan?.purchaseCostPaise,
    commissionPaise: toPaise(app.coupon?.commissionAmount ?? 0),
  };
  await new Payment(receipt).validate();
  await Payment.updateOne(
    { _id: t._id },
    { $setOnInsert: receipt },
    { upsert: true },
  );
  const spent = await postCoins(t, wallet, at, !!app.payment);
  if (t.coupon) await releaseCoupon(String(t._id));
  await Checkout.updateOne(
    { _id: t._id },
    {
      $set: { state: "complete" },
      $unset: { recoveryDriver: 1, recoveryAt: 1, reportToken: 1 },
    },
  );
  await Wallet.updateOne(
    { hold: t._id },
    { $unset: { hold: 1, reserved: 1, holdUntil: 1 } },
  );
  await purchase(
    app.applicationNumber,
    safarContext,
    receipt.amountPaise,
    receipt.commissionPaise,
    !!app.payment,
  );
  if (settings.mode !== "disabled")
    for (const [kind, n] of [
      ["credit", t.credit],
      ["redemption", spent],
    ] as const)
      if (n)
        await enqueueEmail(
          {
            key: String(t._id),
            event: "admin.wallet." + kind,
            title: "Wahano Safar Suraksha · Wallet " + kind,
            summary: app.applicationNumber + " · " + n + " coins",
            at,
          },
          settings,
        ).catch(() => console.error("Wallet notice unavailable"));
}

// Idempotent batch and ledger mutations shared by both services.
export async function postCoins(
  t: Pick<
    Ticket,
    "_id" | "credit" | "rules" | "rate" | "unlockMonths" | "expiryMonths"
  > & { allocations: ReadonlyArray<{ batch: Types.ObjectId; coins: number }> },
  wallet: { _id: Types.ObjectId },
  at: Date,
  paid: boolean,
) {
  const move = async (
    batch: Types.ObjectId,
    kind: "credit" | "redeem",
    coins: number,
  ) => {
    const key = { wallet: wallet._id, payment: t._id, batch, kind };
    await Ledger.updateOne(
      key,
      { $setOnInsert: { ...key, coins, coinPaise: t.rate } },
      { upsert: true },
    );
  };
  let spent = 0;
  for (const a of t.allocations) {
    const filter = { _id: a.batch, wallet: wallet._id };
    const debited = await Batch.updateOne(
      { ...filter, remaining: { $gte: a.coins }, redeemedBy: { $ne: t._id } },
      { $inc: { remaining: -a.coins }, $addToSet: { redeemedBy: t._id } },
    );
    if (
      !debited.modifiedCount &&
      !(await Batch.exists({ ...filter, redeemedBy: t._id }))
    )
      throw conflict();
    await move(a.batch, "redeem", a.coins);
    spent += a.coins;
  }
  if (t.credit && paid) {
    const unlockAt = addMonthsIST(at, t.unlockMonths ?? 6);
    const batch = await Batch.findOneAndUpdate(
      { payment: t._id },
      {
        $setOnInsert: {
          wallet: wallet._id,
          rules: t.rules,
          issued: t.credit,
          remaining: t.credit,
          unlockAt,
          expiresAt: t.expiryMonths
            ? addMonthsIST(unlockAt, t.expiryMonths)
            : undefined,
        },
      },
      { upsert: true, returnDocument: "after" },
    ).orFail();
    await move(batch._id, "credit", t.credit);
  }
  // Each document mutation is keyed by the same receipt, including on standalone MongoDB.
  const applied = await Wallet.updateOne(
    { _id: wallet._id, applied: { $ne: t._id }, unused: { $gte: spent } },
    { $inc: { unused: t.credit - spent }, $addToSet: { applied: t._id } },
  );
  if (
    !applied.matchedCount &&
    !(await Wallet.exists({ _id: wallet._id, applied: t._id }))
  )
    throw conflict();

  return spent;
}
