import { integration } from "../finance/paymentController.js";
import { createHash } from "node:crypto";
import express from "express";
import { isObjectIdOrHexString as valid } from "mongoose";
import { Plan, ReviewDiscount } from "./models.js";
import User from "../users/User.js";
import {
  matchesCommercial,
  reviewCommercial,
} from "../services/publicOffers.js";
import Service from "../services/Service.js";
import { Wallet, Batch } from "../finance/models.js";
import { live, locked } from "../finance/wallet.js";
import { activeRules, findActiveRule } from "../rules/rules.js";
import { walletQuote } from "../rules/policy.js";
import {
  findUsableCoupon,
  discount,
  CouponError,
} from "../coupons/couponService.js";
import { reserve } from "../coupons/redemptions.js";
import { isRestricted } from "../operations/accessPolicy.js";
export const quotes = express.Router();
quotes.get("/:driver", async (req, res) => {
  const { driver } = req.params;
  if (!valid(driver)) {
    res.sendStatus(400);
    return;
  }
  const service = await Service.findOne({ code: "REVIEW_RATING" });
  const plans = service
    ? await Plan.find({ service: service._id, active: true })
        .select("name days")
        .lean()
    : [];
  res.json({
    plans: service
      ? plans
          .filter((p) => matchesCommercial(service, p._id))
          .map((p) => ({
            ...p,
            days: service.commercePlanId
              ? (service.validityDays ?? p.days)
              : p.days,
          }))
      : [],
    percent: (await ReviewDiscount.findOne({ driver }))?.percent ?? 0,
  });
});
quotes.put("/:driver", async (req, res) => {
  const { driver } = req.params,
    percent = req.body?.percent;
  if (
    !valid(driver) ||
    !Number.isInteger(percent) ||
    percent < 0 ||
    percent > 100 ||
    !(await User.exists({
      _id: driver,
      role: "driver",
      status: "active",
      blockedAt: null,
    }))
  ) {
    res.status(400).json({
      message: "Choose an active driver and a discount from 0 to 100.",
    });
    return;
  }
  const before = await ReviewDiscount.findOneAndUpdate(
    { driver },
    { $set: { percent, assignedBy: req.user!._id } },
    { upsert: true },
  );
  res.locals.change = {
    subjectId: driver,
    target: "Review discount",
    before: { percent: before?.percent ?? 0 },
    after: { percent },
  };
  res.json({ percent });
});
export class QuoteError extends Error {}
export async function eligibleReviewPlan(driver: string, plan: string) {
  if (!valid(driver) || !valid(plan))
    throw new QuoteError("Invalid selection.");
  const service = await Service.findOne({
    code: "REVIEW_RATING",
    archived: { $ne: true },
  }).select("+costPaise");
  if (!service || !service.isActive)
    throw new QuoteError("Review & Rating is currently unavailable.");
  if (service.comingSoon || !service.purchaseEnabled)
    throw new QuoteError("Review & Rating is not accepting new purchases.");
  if (integration(service) !== "subscription")
    throw new QuoteError("Review & Rating subscription setup is incomplete.");
  const row = await Plan.findOne({
    _id: plan,
    service: service._id,
    active: true,
  });
  if (!row)
    throw new QuoteError(
      "The selected Review & Rating plan is inactive or unavailable. Refresh the service.",
    );
  const user = await User.findOne({
    _id: driver,
    role: "driver",
    blockedAt: null,
    status: "active",
  });
  if (!user || !user.phone)
    throw new QuoteError(
      "An active driver account with a mobile number is required.",
    );
  if (await isRestricted(user.phone))
    throw new QuoteError("This account is restricted. Contact support.");
  if (service?.commercePlanId) {
    if (
      !matchesCommercial(service, row._id) ||
      service.costPaise == null ||
      service.pricePaise == null ||
      service.gstPercent == null ||
      service.validityDays == null
    )
      throw new QuoteError("Service pricing unavailable.");
    const effective = reviewCommercial(service, row.toObject());
    row.set({
      pricePaise: effective.pricePaise,
      gstPercent: effective.gstPercent,
      days: effective.days,
      costPaise: service.costPaise,
    });
  }
  return { user, row };
}
export async function quote(driver: string, plan: string, code: unknown) {
  const { user, row } = await eligibleReviewPlan(driver, plan);
  const percent = (await ReviewDiscount.findOne({ driver }))?.percent ?? 0;
  const price = row.pricePaise,
    individual = Math.round((price * percent) / 100);
  let reduction = individual;
  let referral;
  if (code) {
    const { coupon, agent } = await findUsableCoupon(code, "REVIEW_RATING");
    if (
      !user.phone ||
      agent?.phone === user.phone ||
      agent?.id === driver ||
      (agent && (await isRestricted(agent.phone)))
    )
      throw new CouponError("Not eligible.");
    const amount = Math.min(price, Math.round(discount(coupon) * 100));
    if (amount > individual || agent) {
      await reserve(coupon._id, user.phone);
      reduction = Math.max(individual, amount);
      referral = {
        id: coupon._id,
        code: coupon.code,
        partner: agent?._id,
        source: agent
          ? agent.role === "on_role_agent"
            ? "agent"
            : "franchise"
          : "direct",
      };
    }
  }
  const now = new Date(),
    wallet = await Wallet.findOne({ driver });
  if (wallet && locked(wallet, now))
    throw new QuoteError("Wallet in use. Refresh after checkout.");
  const batches = wallet
    ? await Batch.find({
        wallet: wallet._id,
        ...live(now),
        unlockAt: { $lte: now },
      }).sort({ unlockAt: 1, _id: 1 })
    : [];
  const available = batches.reduce((n, b) => n + b.remaining, 0);
  const rules = await activeRules("wallet").catch((error: unknown) => {
    if (error instanceof Error && "status" in error && error.status === 409)
      return null;
    throw error;
  });
  if (!rules?.id)
    throw new QuoteError(
      "Wallet rules are missing or invalid. Please contact support.",
    );
  const rate = rules.values,
    result = walletQuote(rate, price, reduction, available, now);
  let left = result.spent;
  const allocations = [];
  for (const batch of batches) {
    if (!left) break;
    const coins = Math.min(batch.remaining, left);
    allocations.push({ batch: batch._id, coins });
    left -= coins;
  }
  const walletPaise = result.spent * rate.coinPaise,
    net = price - reduction - walletPaise,
    tax = Math.round((net * row.gstPercent) / 100);
  const amounts = { price, reduction, walletPaise, tax, total: net + tax };
  if (referral?.partner && amounts.total > 0)
    await findActiveRule("commission", "REVIEW_RATING").catch((e) => {
      if (e.status === 409)
        throw new QuoteError(
          "Invalid partner commission settings. Contact support.",
        );
      throw e;
    });
  const terms = {
    name: row.name,
    days: row.days,
    pricePaise: price,
    costPaise: row.costPaise,
    gstPercent: row.gstPercent,
    features: row.features,
    benefits: row.benefits,
  };
  const snapshot = {
    terms,
    amounts,
    referral,
    allocations,
    credit: amounts.total ? result.credit : 0,
    rules: rules.id,
    rate: rate.coinPaise,
    unlockMonths: rate.unlockMonths,
    expiryMonths: rate.expiryMonths,
    percent: reduction > individual ? 0 : percent,
    service: row.service,
  };
  const version = createHash("sha256")
    .update(JSON.stringify({ driver, plan, snapshot }))
    .digest("hex");
  return {
    snapshot,
    phone: user.phone,
    summary: {
      ...amounts,
      version,
      couponApplied: reduction > individual,
      referralRecorded: !!referral?.partner,
    },
  };
}
export function quoteFailure(e: unknown, res: express.Response) {
  if (e instanceof CouponError || e instanceof QuoteError) {
    res
      .status(e instanceof CouponError ? 400 : 409)
      .json({ message: e.message });
    return;
  }
  throw e;
}
quotes.get("/:driver/:plan", async (req, res) => {
  try {
    res.json(
      (await quote(req.params.driver, req.params.plan, req.query.coupon))
        .summary,
    );
  } catch (e) {
    quoteFailure(e, res);
  }
});
