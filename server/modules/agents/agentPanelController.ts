import { commonTarget } from "../rules/rules.js";
import { Payment, Commission } from "../finance/models.js";
import { usedUp } from "../coupons/redemptions.js";
import Service from "../services/Service.js";
//
// The logged-in agent's own panel (on-role and off-role agents). Mounted under /api/agent.
//
//   GET  /api/agent/referral-codes         -> the agent's own referral code(s), shown on the dashboard
//                                             so the agent can copy and share it with clients
//   GET  /api/agent/earnings               -> every sale made with the agent's referral code, the
//                                             commission earned for each, and the totals
//   GET  /api/agent/sold-plans             -> the Safar Suraksha plans drivers bought with the agent's
//                                             referral code: purchase date, driver, plan, expiry
//   POST /api/agent/withdrawals            -> request the withdrawal of one sale's commission
//                                             body: { applicationId }
//
// Earnings use verified referrals across services. Withdrawal requests still reference Safar applications.
import { partnerNotice } from "../notifications/partner.js";
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { ROLES } from "../../constants/roles.js";
import AgentAccount from "./AgentAccount.js";
import { discount, expired } from "../coupons/couponService.js";
import Coupon from "../coupons/Coupon.js";
import SafarSurakshaApplication from "../safar-suraksha/SafarSurakshaApplication.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import { partnerSales, getMonthKey } from "./agentCommission.js";
import { getPlanExpiry } from "../safar-suraksha/planExpiry.js";

const isAgentRole = (role: string): boolean =>
  role === ROLES.ON_ROLE_AGENT || role === ROLES.OFF_ROLE_AGENT;

// GET /api/agent/referral-codes
// The agent's referral code is the coupon an admin created for them (Admin -> Coupons / Agents).
// Active codes come first. Normally an agent has exactly one.
export const getMyReferralCodes: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !isAgentRole(user.role)) {
      res.status(403).json({ success: false, message: "Access denied." });
      return;
    }

    const coupons = await Coupon.find({ agent: user._id }).sort({
      createdAt: 1,
    });

    const counts = await usedUp(
      coupons.filter((c) => c.maxUses).map((c) => c._id),
    );
    const services = await Service.find().select("name code").lean();
    const referralCodes = coupons
      .map((coupon) => ({
        code: coupon.code,
        discountAmount: discount(coupon),
        services: coupon.allServices
          ? "All services"
          : services
              .filter((s) =>
                coupon.serviceIds?.length
                  ? coupon.serviceIds.some((id) => String(id) === String(s._id))
                  : s.code === "SAFAR_SURAKSHA",
              )
              .map((s) => s.name)
              .join(", "),
        status:
          expired(coupon) ||
          (coupon.maxUses &&
            (counts.get(String(coupon._id)) ?? 0) >= coupon.maxUses)
            ? "inactive"
            : coupon.status,
      }))
      .sort(
        (a, b) => Number(b.status === "active") - Number(a.status === "active"),
      );

    res.status(200).json({ success: true, referralCodes });
  } catch (error) {
    console.error("Get referral codes error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

interface SoldPlanRecord {
  coupon?: { code: string; discountAmount: number };
  _id: mongoose.Types.ObjectId;
  applicationNumber: string;
  createdAt: Date;
  driver: { name: string };
  plan: { name: string; pricePeriod: string; validityDays?: number };
}

// GET /api/agent/sold-plans
export const getMySoldPlans: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !isAgentRole(user.role)) {
      res.status(403).json({ success: false, message: "Access denied." });
      return;
    }

    const sales = await SafarSurakshaApplication.find({
      "coupon.agent": user._id,
      status: "confirmed",
    })
      .select(
        "applicationNumber coupon.code coupon.discountAmount createdAt driver.name plan.name plan.pricePeriod plan.validityDays",
      )
      .sort({ createdAt: -1 })
      .lean<SoldPlanRecord[]>();

    const now = new Date();

    const soldPlans = sales.map((sale) => {
      const { expiryDate, daysLeft, isActive } = getPlanExpiry(
        sale.createdAt,
        sale.plan.pricePeriod,
        now,
        sale.plan.validityDays,
      );

      return {
        applicationId: sale._id.toString(),
        couponCode: sale.coupon?.code,
        discountAmount: sale.coupon?.discountAmount,
        applicationNumber: sale.applicationNumber,
        purchasedAt: sale.createdAt,
        driverName: sale.driver.name,
        planName: sale.plan.name,
        expiryDate,
        daysLeft,
        isActive,
      };
    });

    res.status(200).json({ success: true, soldPlans });
  } catch (error) {
    console.error("Get agent sold plans error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// GET /api/agent/earnings
export const getMyEarnings: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !isAgentRole(user.role)) {
      res.status(403).json({ success: false, message: "Access denied." });
      return;
    }

    const sales = await partnerSales([user], { includeVerifiedZero: true });

    const withdrawals =
      sales.length > 0
        ? await Withdrawal.find({
            application: { $in: sales.map((sale) => sale._id) },
          })
        : [];

    const withdrawalBySale = new Map(
      withdrawals.map((item) => [item.application.toString(), item]),
    );

    const currentMonth = getMonthKey(new Date());

    let totalEarned = 0;
    let thisMonthEarned = 0;
    let thisMonthSales = 0;

    const rows = sales.map((sale) => {
      const commission = sale.commission;
      const amount = commission.amount;
      const withdrawal = withdrawalBySale.get(sale._id.toString());

      if (amount != null)
        totalEarned = Math.round((totalEarned + amount) * 100) / 100;

      if (commission?.month === currentMonth) {
        if (amount != null)
          thisMonthEarned = Math.round((thisMonthEarned + amount) * 100) / 100;
        if (sale.commissionVersion != null && sale.commissionRole === user.role)
          thisMonthSales += 1;
      }

      return {
        applicationId: sale._id.toString(),
        applicationNumber: sale.applicationNumber,
        driverName: sale.driver.name,
        planName: sale.plan.name,
        soldAt: sale.payment!.paidAt,
        month: commission?.month ?? getMonthKey(sale.createdAt),
        saleNumberInMonth:
          sale.commissionVersion == null && amount === 0
            ? 0
            : commission.saleNumberInMonth,
        commission: amount,
        withdrawal:
          !withdrawal && sale.settled
            ? { status: "paid", transactionId: "" }
            : withdrawal
              ? {
                  status: withdrawal.status,
                  reason: withdrawal.reason,
                  paidAt: withdrawal.paidAt ?? withdrawal.processedAt,
                  requestedAt: withdrawal.requestedAt,
                  // the payment reference the admin entered when paying (empty until paid)
                  transactionId:
                    withdrawal.status === "paid"
                      ? (withdrawal.transactionId ?? "")
                      : "",
                }
              : null,
      };
    });

    const payments = await Payment.find({
      partner: user._id,
      application: null,
      source: { $in: ["agent", "franchise"] },
      status: "successful",
      verifiedAt: { $type: "date" },
      paymentId: { $type: "string", $ne: "" },
      amountPaise: { $gt: 0 },
    })
      .populate<{ driver: { name: string } }>("driver", "name")
      .populate<{ service: { name: string } }>("service", "name")
      .lean();
    const entries = await Commission.find({
      partner: user._id,
      payment: { $in: payments.map((p) => p._id) },
    }).lean();
    const ledger = new Map(entries.map((e) => [String(e.payment), e]));
    const additional = payments.flatMap((p) => {
      const entry = ledger.get(String(p._id));
      if (!p.verifiedAt || (!entry && p.commissionPaise > 0)) return [];
      const paise = entry?.amountPaise ?? 0,
        month = getMonthKey(p.verifiedAt);
      totalEarned = (Math.round(totalEarned * 100) + paise) / 100;
      if (month === currentMonth) {
        thisMonthEarned = (Math.round(thisMonthEarned * 100) + paise) / 100;
        if (
          entry &&
          p.source ===
            (user.role === ROLES.ON_ROLE_AGENT ? "agent" : "franchise")
        )
          thisMonthSales++;
      }
      return [
        {
          applicationId: String(p._id),
          applicationNumber: p.orderId,
          driverName: p.driver?.name ?? "",
          planName: p.service?.name ?? "",
          soldAt: p.verifiedAt,
          month,
          saleNumberInMonth:
            entry?.saleNumber ?? entry?.reviewOrdinal ?? entry?.ordinal ?? 0,
          commission: paise / 100,
          withdrawable: false,
          withdrawal:
            entry?.status === "paid"
              ? { status: "paid", transactionId: "" }
              : null,
        },
      ];
    });
    res.status(200).json({
      success: true,
      summary: {
        unresolved: rows.filter((r) => r.commission == null).length,
        totalEarned,
        totalSales: sales.length + additional.length,
        thisMonthEarned,
        thisMonthSales,
        monthlyTarget:
          user.role === ROLES.OFF_ROLE_AGENT
            ? await commonTarget(new Date())
            : null,
      },
      sales: [...rows, ...additional].sort(
        (a, b) => Number(b.soldAt) - Number(a.soldAt),
      ),
    });
  } catch (error) {
    console.error("Get agent earnings error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// POST /api/agent/withdrawals   body: { applicationId }
export const requestWithdrawal: RequestHandler = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !isAgentRole(user.role)) {
      res.status(403).json({ success: false, message: "Access denied." });
      return;
    }

    const body: unknown = req.body;
    const applicationId =
      typeof body === "object" && body !== null
        ? String((body as Record<string, unknown>)["applicationId"] ?? "")
        : "";

    if (!mongoose.isValidObjectId(applicationId)) {
      res.status(400).json({ success: false, message: "Invalid sale." });
      return;
    }

    // The commission is always worked out on the server, never taken from the request
    const sales = await partnerSales([user]);

    const sale = sales.find((item) => item._id.toString() === applicationId);

    if (!sale) {
      res.status(404).json({ success: false, message: "Sale not found." });
      return;
    }

    if (sale.settled) {
      res
        .status(409)
        .json({ message: "This commission has already been paid." });
      return;
    }
    const commission = sale.commission;
    if (
      commission.amount == null ||
      !Number.isFinite(commission.amount) ||
      commission.amount <= 0
    ) {
      res.status(409).json({
        success: false,
        message: "No verified positive commission is available for this sale.",
      });
      return;
    }
    // The admin needs to know where to pay: the agent's active account is copied onto the request
    const account = await AgentAccount.findOne({
      agent: user._id,
      isActive: true,
    });

    if (!account) {
      res.status(400).json({
        success: false,
        message:
          "Please add a payment account and make it active in Accounts before requesting a withdrawal.",
      });
      return;
    }

    const existing = await Withdrawal.findOne({ application: sale._id });

    // Only a rejected request can be requested again
    if (existing && existing.status !== "rejected") {
      res.status(409).json({
        success: false,
        message:
          existing.status === "paid"
            ? "This commission has already been paid."
            : "A withdrawal has already been requested for this sale.",
      });
      return;
    }

    const snapshot = {
      type: account.type,
      holderName: account.holderName,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      ifsc: account.ifsc,
      upiId: account.upiId,
    };
    const fields = {
      amount: commission.amount,
      account: snapshot,
      status: "pending" as const,
      requestedAt: new Date(),
      processedAt: null,
      approvedAt: null,
      reason: "",
      transactionId: "",
    };
    const withdrawal = existing
      ? await Withdrawal.findOneAndUpdate(
          {
            _id: existing._id,
            agent: user._id,
            status: "rejected",
            requestedAt: existing.requestedAt,
          },
          {
            $set: { ...fields, attempt: (existing.attempt ?? 1) + 1 },
            $push: {
              previous: {
                requestedAt: existing.requestedAt,
                processedAt: existing.processedAt,
                reason: existing.reason ?? "",
              },
            },
          },
          { returnDocument: "after", runValidators: true },
        )
      : await Withdrawal.create({
          ...fields,
          agent: user._id,
          application: sale._id,
        });
    if (!withdrawal) {
      res.status(409).json({ message: "Withdrawal already changed." });
      return;
    }
    await partnerNotice(
      user,
      "withdrawal.requested",
      withdrawal.id + "-" + withdrawal.attempt,
      "Withdrawal requested",
      "Your request for ₹" + withdrawal.amount + " is awaiting approval.",
      true,
    );

    res.status(201).json({
      success: true,
      message: "Withdrawal requested.",
      withdrawal: {
        status: withdrawal.status,
        requestedAt: withdrawal.requestedAt,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      (error as { code?: number }).code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "A withdrawal has already been requested for this sale.",
      });
      return;
    }

    console.error("Request withdrawal error:", error);

    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
