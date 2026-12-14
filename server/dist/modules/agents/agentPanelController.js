import mongoose from "mongoose";
import { ROLES } from "../../constants/roles.js";
import AgentAccount from "./AgentAccount.js";
import Coupon from "../coupons/Coupon.js";
import SafarSurakshaApplication from "../safar-suraksha/SafarSurakshaApplication.js";
import Withdrawal from "../withdrawals/Withdrawal.js";
import { calculateCommissions, getMonthKey } from "./agentCommission.js";
import { getPlanExpiry } from "../safar-suraksha/planExpiry.js";
const isAgentRole = (role) => role === ROLES.ON_ROLE_AGENT || role === ROLES.OFF_ROLE_AGENT;
// Confirmed sales made with this agent's coupons
const findSales = (agentId) => SafarSurakshaApplication.find({
    "coupon.agent": agentId,
    status: "confirmed",
})
    .select("applicationNumber createdAt driver.name plan.name")
    .sort({ createdAt: -1 })
    .lean();
// GET /api/agent/referral-codes
// The agent's referral code is the coupon an admin created for them (Admin -> Coupons / Agents).
// Active codes come first. Normally an agent has exactly one.
export const getMyReferralCodes = async (req, res) => {
    try {
        const user = req.user;
        if (!user || !isAgentRole(user.role)) {
            res.status(403).json({ success: false, message: "Access denied." });
            return;
        }
        const coupons = await Coupon.find({ agent: user._id }).sort({
            createdAt: 1,
        });
        const referralCodes = coupons
            .map((coupon) => ({ code: coupon.code, status: coupon.status }))
            .sort((a, b) => Number(b.status === "active") - Number(a.status === "active"));
        res.status(200).json({ success: true, referralCodes });
    }
    catch (error) {
        console.error("Get referral codes error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};
// GET /api/agent/sold-plans
export const getMySoldPlans = async (req, res) => {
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
            .select("applicationNumber createdAt driver.name plan.name plan.pricePeriod")
            .sort({ createdAt: -1 })
            .lean();
        const now = new Date();
        const soldPlans = sales.map((sale) => {
            const { expiryDate, daysLeft, isActive } = getPlanExpiry(sale.createdAt, sale.plan.pricePeriod, now);
            return {
                applicationId: sale._id.toString(),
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
    }
    catch (error) {
        console.error("Get agent sold plans error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};
// GET /api/agent/earnings
export const getMyEarnings = async (req, res) => {
    try {
        const user = req.user;
        if (!user || !isAgentRole(user.role)) {
            res.status(403).json({ success: false, message: "Access denied." });
            return;
        }
        const sales = await findSales(user._id);
        const commissions = calculateCommissions(user.role, sales.map((sale) => ({
            id: sale._id.toString(),
            createdAt: sale.createdAt,
        })));
        const withdrawals = sales.length > 0
            ? await Withdrawal.find({
                application: { $in: sales.map((sale) => sale._id) },
            })
            : [];
        const withdrawalBySale = new Map(withdrawals.map((item) => [item.application.toString(), item]));
        const currentMonth = getMonthKey(new Date());
        let totalEarned = 0;
        let thisMonthEarned = 0;
        let thisMonthSales = 0;
        const rows = sales.map((sale) => {
            const commission = commissions.get(sale._id.toString());
            const amount = commission?.amount ?? 0;
            const withdrawal = withdrawalBySale.get(sale._id.toString());
            totalEarned += amount;
            if (commission?.month === currentMonth) {
                thisMonthEarned += amount;
                thisMonthSales += 1;
            }
            return {
                applicationId: sale._id.toString(),
                applicationNumber: sale.applicationNumber,
                driverName: sale.driver.name,
                planName: sale.plan.name,
                soldAt: sale.createdAt,
                month: commission?.month ?? getMonthKey(sale.createdAt),
                saleNumberInMonth: commission?.saleNumberInMonth ?? 0,
                commission: amount,
                withdrawal: withdrawal
                    ? {
                        status: withdrawal.status,
                        requestedAt: withdrawal.requestedAt,
                        // the payment reference the admin entered when paying (empty until paid)
                        transactionId: withdrawal.status === "paid"
                            ? (withdrawal.transactionId ?? "")
                            : "",
                    }
                    : null,
            };
        });
        res.status(200).json({
            success: true,
            summary: {
                totalEarned,
                totalSales: sales.length,
                thisMonthEarned,
                thisMonthSales,
            },
            sales: rows,
        });
    }
    catch (error) {
        console.error("Get agent earnings error:", error);
        res.status(500).json({ success: false, message: "Internal server error." });
    }
};
// POST /api/agent/withdrawals   body: { applicationId }
export const requestWithdrawal = async (req, res) => {
    try {
        const user = req.user;
        if (!user || !isAgentRole(user.role)) {
            res.status(403).json({ success: false, message: "Access denied." });
            return;
        }
        const body = req.body;
        const applicationId = typeof body === "object" && body !== null
            ? String(body["applicationId"] ?? "")
            : "";
        if (!mongoose.isValidObjectId(applicationId)) {
            res.status(400).json({ success: false, message: "Invalid sale." });
            return;
        }
        // The commission is always worked out on the server, never taken from the request
        const sales = await findSales(user._id);
        const sale = sales.find((item) => item._id.toString() === applicationId);
        if (!sale) {
            res.status(404).json({ success: false, message: "Sale not found." });
            return;
        }
        const commission = calculateCommissions(user.role, sales.map((item) => ({
            id: item._id.toString(),
            createdAt: item.createdAt,
        }))).get(applicationId);
        if (!commission) {
            res.status(404).json({ success: false, message: "Sale not found." });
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
                message: "Please add a payment account and make it active in Accounts before requesting a withdrawal.",
            });
            return;
        }
        const existing = await Withdrawal.findOne({ application: sale._id });
        // Only a rejected request can be requested again
        if (existing && existing.status !== "rejected") {
            res.status(409).json({
                success: false,
                message: existing.status === "paid"
                    ? "This commission has already been paid."
                    : "A withdrawal has already been requested for this sale.",
            });
            return;
        }
        const withdrawal = existing ??
            new Withdrawal({
                agent: user._id,
                application: sale._id,
                amount: commission.amount,
            });
        withdrawal.amount = commission.amount;
        withdrawal.account = {
            type: account.type,
            holderName: account.holderName,
            bankName: account.bankName,
            accountNumber: account.accountNumber,
            ifsc: account.ifsc,
            upiId: account.upiId,
        };
        withdrawal.status = "pending";
        withdrawal.requestedAt = new Date();
        withdrawal.processedAt = null;
        withdrawal.transactionId = "";
        await withdrawal.save();
        res.status(201).json({
            success: true,
            message: "Withdrawal requested.",
            withdrawal: {
                status: withdrawal.status,
                requestedAt: withdrawal.requestedAt,
            },
        });
    }
    catch (error) {
        if (typeof error === "object" &&
            error !== null &&
            error.code === 11000) {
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
//# sourceMappingURL=agentPanelController.js.map