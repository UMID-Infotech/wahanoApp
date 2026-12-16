import express from "express";
import { isObjectIdOrHexString as valid } from "mongoose";
import { Plan, ReviewDiscount } from "./models.js";
import { Profile } from "../operations/models.js";
import User from "../users/User.js";
import Service from "../services/Service.js";
import { Wallet, Batch } from "../finance/models.js";
import { live, locked } from "../finance/wallet.js";
import { activeRules } from "../rules/rules.js";
import { walletQuote } from "../rules/policy.js";
import { findUsableCoupon, discount, CouponError, } from "../coupons/couponService.js";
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
        plans,
        percent: (await ReviewDiscount.findOne({ driver }))?.percent ?? 0,
    });
});
quotes.put("/:driver", async (req, res) => {
    const { driver } = req.params, percent = req.body?.percent;
    if (!valid(driver) ||
        !Number.isInteger(percent) ||
        percent < 0 ||
        percent > 100 ||
        !(await User.exists({
            _id: driver,
            role: "driver",
            status: "active",
            blockedAt: null,
        }))) {
        res.status(400).json({
            message: "Choose an active driver and a discount from 0 to 100.",
        });
        return;
    }
    const before = await ReviewDiscount.findOneAndUpdate({ driver }, { $set: { percent, assignedBy: req.user._id } }, { upsert: true });
    res.locals.change = {
        subjectId: driver,
        target: "Review discount",
        before: { percent: before?.percent ?? 0 },
        after: { percent },
    };
    res.json({ percent });
});
quotes.get("/:driver/:plan", async (req, res) => {
    const { driver, plan } = req.params;
    if (!valid(driver) || !valid(plan)) {
        res.sendStatus(400);
        return;
    }
    const service = await Service.findOne({
        code: "REVIEW_RATING",
        isActive: true,
        comingSoon: { $ne: true },
        purchaseEnabled: true,
    });
    const row = service &&
        (await Plan.findOne({ _id: plan, service: service._id, active: true }));
    const user = await User.findOne({
        _id: driver,
        role: "driver",
        blockedAt: null,
        status: "active",
    });
    if (!row ||
        !user ||
        (await isRestricted(user.phone)) ||
        !(await Profile.exists({ driver, status: "approved", active: true }))) {
        res.status(409).json({
            message: "Check service availability, active plan and driver approval.",
        });
        return;
    }
    const percent = (await ReviewDiscount.findOne({ driver }))?.percent ?? 0;
    const price = row.pricePaise;
    let reduction = Math.round((price * percent) / 100);
    if (req.query.coupon) {
        if (percent) {
            res.status(409).json({ message: "Combined discounts are not enabled." });
            return;
        }
        try {
            const { coupon, agent } = await findUsableCoupon(req.query.coupon, "REVIEW_RATING");
            if (!user.phone || agent?.phone === user.phone)
                throw new CouponError("Not eligible.");
            await reserve(coupon._id, user.phone);
            reduction = Math.min(price, Math.round(discount(coupon) * 100));
        }
        catch (e) {
            if (!(e instanceof CouponError))
                throw e;
            res.status(400).json({ message: e.message });
            return;
        }
    }
    const now = new Date(), wallet = await Wallet.findOne({ driver });
    if (wallet && locked(wallet, now)) {
        res.status(409).json({ message: "Wallet in use. Refresh after checkout." });
        return;
    }
    const available = wallet
        ? (await Batch.find({
            wallet: wallet._id,
            ...live(now),
            unlockAt: { $lte: now },
        })).reduce((n, b) => n + b.remaining, 0)
        : 0;
    const rate = (await activeRules("wallet")).values;
    const coins = walletQuote(rate, price, reduction, available, now).spent;
    const walletPaise = coins * rate.coinPaise, net = price - reduction - walletPaise, tax = Math.round((net * row.gstPercent) / 100);
    res.json({ price, reduction, walletPaise, tax, total: net + tax });
});
//# sourceMappingURL=quotes.js.map