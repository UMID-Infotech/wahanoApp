import mongoose from "mongoose";
import { ROLES, USER_STATUS } from "../../constants/roles.js";
import Coupon, { COUPON_CODE_PATTERN, COUPON_LIMITS, COUPON_STATUSES, } from "./Coupon.js";
import SafarSurakshaApplication from "../safar-suraksha/SafarSurakshaApplication.js";
import User from "../users/User.js";
const AGENT_ROLES = [ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT];
class ValidationError extends Error {
}
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
const DUPLICATE_MESSAGE = "A coupon with this code already exists.";
// Shape sent to the admin panel
const formatCoupon = (coupon, agent, stats) => ({
    _id: coupon._id,
    code: coupon.code,
    status: coupon.status,
    commissionAmount: coupon.commissionAmount,
    agent: agent ?? null,
    uses: stats?.uses ?? 0,
    totalEarned: stats?.totalEarned ?? 0,
    createdAt: coupon.createdAt,
    updatedAt: coupon.updatedAt,
});
// Loads agents (name + role) and usage totals for a list of coupons
// Loads agents (name + role) and usage totals for a list of coupons
const loadRelated = async (coupons) => {
    // Only use valid agent IDs.
    // This prevents old/broken coupon documents with a missing agent
    // from crashing the admin coupons API.
    const agentIds = coupons
        .map((coupon) => coupon.agent)
        .filter((agentId) => Boolean(agentId));
    const agents = agentIds.length > 0 ? await User.find({ _id: { $in: agentIds } }) : [];
    const agentById = new Map(agents.map((agent) => [
        agent._id.toString(),
        {
            _id: agent._id.toString(),
            name: agent.name,
            role: agent.role,
            status: agent.status,
        },
    ]));
    // Orders that used each coupon
    // Cancelled orders do not count towards earnings.
    const couponIds = coupons.map((coupon) => coupon._id);
    const usage = couponIds.length > 0
        ? await SafarSurakshaApplication.aggregate([
            {
                $match: {
                    "coupon.couponId": { $in: couponIds },
                    status: { $ne: "cancelled" },
                },
            },
            {
                $group: {
                    _id: "$coupon.couponId",
                    uses: { $sum: 1 },
                    totalEarned: { $sum: "$coupon.commissionAmount" },
                },
            },
        ])
        : [];
    const statsById = new Map(usage.map((row) => [
        row._id.toString(),
        {
            uses: row.uses,
            totalEarned: row.totalEarned,
        },
    ]));
    return { agentById, statsById };
};
// GET /api/admin/coupons   (newest first)
export const getCoupons = async (_req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });
        const { agentById, statsById } = await loadRelated(coupons);
        res.status(200).json({
            success: true,
            coupons: coupons.map((coupon) => formatCoupon(coupon, coupon.agent ? agentById.get(coupon.agent.toString()) : undefined, statsById.get(coupon._id.toString()))),
        });
    }
    catch (error) {
        console.error("Get coupons error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// POST /api/admin/coupons
// body: { owner: "admin" | "agent", code, agentId (only when owner is "agent"), commissionAmount, status? }
//   - owner "admin": coupon belongs to the admin (no agent, no commission)
//   - owner "agent": coupon belongs to one active agent who earns the amount on each use
export const createCoupon = async (req, res) => {
    try {
        const body = asRecord(req.body);
        const code = readString(body["code"]).toUpperCase();
        if (!COUPON_CODE_PATTERN.test(code)) {
            throw new ValidationError(`Coupon code must be ${COUPON_LIMITS.CODE_MIN}-${COUPON_LIMITS.CODE_MAX} characters: letters, numbers, - or _.`);
        }
        const owner = readString(body["owner"]) || "agent";
        if (owner !== "admin" && owner !== "agent") {
            throw new ValidationError("Please choose Agent or Admin.");
        }
        let agent = null;
        if (owner === "agent") {
            const agentId = readString(body["agentId"]);
            if (!agentId || !mongoose.isValidObjectId(agentId)) {
                throw new ValidationError("Please select an agent.");
            }
            // The agent must exist in the database, be an on-role / off-role agent and be active
            agent = await User.findOne({
                _id: agentId,
                role: { $in: AGENT_ROLES },
                status: USER_STATUS.ACTIVE,
            });
            if (!agent) {
                throw new ValidationError("Please select an active agent.");
            }
        }
        const rawAmount = body["commissionAmount"];
        const commissionAmount = typeof rawAmount === "number" ? rawAmount : Number(readString(rawAmount));
        if (!Number.isFinite(commissionAmount) ||
            commissionAmount <= 0 ||
            commissionAmount > COUPON_LIMITS.COMMISSION_MAX) {
            throw new ValidationError("Please enter a valid amount greater than 0.");
        }
        // Keep rupees + at most 2 decimals
        const roundedAmount = Math.round(commissionAmount * 100) / 100;
        const status = (readString(body["status"]) || "active");
        if (!COUPON_STATUSES.includes(status)) {
            throw new ValidationError("Please choose a valid status.");
        }
        if (await Coupon.exists({ code })) {
            res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
            return;
        }
        const coupon = await Coupon.create({
            code,
            agent: agent ? agent._id : null,
            commissionAmount: roundedAmount,
            status,
        });
        res.status(201).json({
            success: true,
            message: "Coupon created successfully.",
            coupon: formatCoupon(coupon, agent
                ? {
                    _id: agent._id.toString(),
                    name: agent.name,
                    role: agent.role,
                    status: agent.status,
                }
                : undefined, undefined),
        });
    }
    catch (error) {
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid coupon data.",
            });
            return;
        }
        console.error("Create coupon error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// GET /api/admin/coupons/:id   (admin — one coupon, used to pre-fill the edit form)
export const getCouponById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({ success: false, message: "Invalid coupon id." });
            return;
        }
        const coupon = await Coupon.findById(id);
        if (!coupon) {
            res.status(404).json({ success: false, message: "Coupon not found." });
            return;
        }
        const { agentById, statsById } = await loadRelated([coupon]);
        res.status(200).json({
            success: true,
            coupon: formatCoupon(coupon, coupon.agent ? agentById.get(coupon.agent.toString()) : undefined, statsById.get(coupon._id.toString())),
        });
    }
    catch (error) {
        console.error("Get coupon error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PUT /api/admin/coupons/:id   (:id is the coupon's MongoDB _id)
// body: same as create — { owner, code, agentId (only when owner is "agent"), commissionAmount, status? }
// Orders that already used the coupon keep the amount that was recorded on them, so changing the
// amount only affects future orders.
export const updateCoupon = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            throw new ValidationError("Invalid coupon id.");
        }
        const coupon = await Coupon.findById(id);
        if (!coupon) {
            res.status(404).json({ success: false, message: "Coupon not found." });
            return;
        }
        const body = asRecord(req.body);
        const code = readString(body["code"]).toUpperCase();
        if (!COUPON_CODE_PATTERN.test(code)) {
            throw new ValidationError(`Coupon code must be ${COUPON_LIMITS.CODE_MIN}-${COUPON_LIMITS.CODE_MAX} characters: letters, numbers, - or _.`);
        }
        const owner = readString(body["owner"]) || (coupon.agent ? "agent" : "admin");
        if (owner !== "admin" && owner !== "agent") {
            throw new ValidationError("Please choose Agent or Admin.");
        }
        let agent = null;
        if (owner === "agent") {
            const agentId = readString(body["agentId"]);
            if (!agentId || !mongoose.isValidObjectId(agentId)) {
                throw new ValidationError("Please select an agent.");
            }
            agent = await User.findOne({ _id: agentId, role: { $in: AGENT_ROLES } });
            if (!agent) {
                throw new ValidationError("Please select a valid agent.");
            }
            // Another agent must be active. The coupon's current agent may stay even if inactive now.
            const isCurrentAgent = coupon.agent?.toString() === agent._id.toString();
            if (!isCurrentAgent && agent.status !== USER_STATUS.ACTIVE) {
                throw new ValidationError("Please select an active agent.");
            }
        }
        const rawAmount = body["commissionAmount"];
        const commissionAmount = typeof rawAmount === "number" ? rawAmount : Number(readString(rawAmount));
        if (!Number.isFinite(commissionAmount) ||
            commissionAmount <= 0 ||
            commissionAmount > COUPON_LIMITS.COMMISSION_MAX) {
            throw new ValidationError("Please enter a valid amount greater than 0.");
        }
        // Keep rupees + at most 2 decimals
        const roundedAmount = Math.round(commissionAmount * 100) / 100;
        const status = (readString(body["status"]) ||
            coupon.status);
        if (!COUPON_STATUSES.includes(status)) {
            throw new ValidationError("Please choose a valid status.");
        }
        // A changed code must not be used by another coupon
        if (code !== coupon.code &&
            (await Coupon.exists({ code, _id: { $ne: coupon._id } }))) {
            res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
            return;
        }
        coupon.code = code;
        coupon.agent = agent ? agent._id : null;
        coupon.commissionAmount = roundedAmount;
        coupon.status = status;
        await coupon.save();
        const { agentById, statsById } = await loadRelated([coupon]);
        res.status(200).json({
            success: true,
            message: "Coupon updated successfully.",
            coupon: formatCoupon(coupon, coupon.agent ? agentById.get(coupon.agent.toString()) : undefined, statsById.get(coupon._id.toString())),
        });
    }
    catch (error) {
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (isDuplicateKeyError(error)) {
            res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid coupon data.",
            });
            return;
        }
        console.error("Update coupon error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PATCH /api/admin/coupons/:id/status   (:id is the coupon's MongoDB _id)
// body: { status: "active" | "inactive" }
export const updateCouponStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({ success: false, message: "Invalid coupon id." });
            return;
        }
        const status = readString(asRecord(req.body)["status"]);
        if (!COUPON_STATUSES.includes(status)) {
            res
                .status(400)
                .json({ success: false, message: "Please choose a valid status." });
            return;
        }
        const coupon = await Coupon.findByIdAndUpdate(id, { status }, { new: true, runValidators: true });
        if (!coupon) {
            res.status(404).json({ success: false, message: "Coupon not found." });
            return;
        }
        const { agentById, statsById } = await loadRelated([coupon]);
        res.status(200).json({
            success: true,
            message: `Coupon marked as ${status}.`,
            coupon: formatCoupon(coupon, coupon.agent ? agentById.get(coupon.agent.toString()) : undefined, statsById.get(coupon._id.toString())),
        });
    }
    catch (error) {
        console.error("Update coupon status error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
//# sourceMappingURL=couponController.js.map