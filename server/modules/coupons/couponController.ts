//
// Admin endpoints for agent referral coupons (admin panel -> Coupons).
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { ROLES, USER_STATUS, type Role } from "../../constants/roles.js";
import Coupon, {
  COUPON_CODE_PATTERN,
  COUPON_LIMITS,
  COUPON_STATUSES,
  type CouponDocument,
  type CouponStatus,
} from "./Coupon.js";
import Service from "../services/Service.js";
import { discount, expired } from "./couponService.js";
import { usage, sum } from "./redemptions.js";
import User, { type UserDocument } from "../users/User.js";

const AGENT_ROLES: Role[] = [ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT];

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

const DUPLICATE_MESSAGE = "A coupon with this code already exists.";

interface AgentSummary {
  _id: string;
  name: string;
  role: Role;
  status: string;
}

interface UsageStats {
  uses: number;
  unresolved: number;
  totalEarned: number;
  totalDiscount: number;
}

// Shape sent to the admin panel
const formatCoupon = (
  coupon: CouponDocument,
  agent: AgentSummary | undefined,
  stats: UsageStats | undefined,
) => ({
  _id: coupon._id,
  code: coupon.code,
  status: coupon.status,
  discountAmount: discount(coupon),
  commissionAmount: discount(coupon),
  serviceIds: coupon.serviceIds ?? [],
  allServices: !!coupon.allServices,
  expiresOn: coupon.expiresOn ?? null,
  maxUses: coupon.maxUses ?? null,
  perCustomer: coupon.perCustomer ?? null,
  expired: expired(coupon),
  totalDiscount: stats?.totalDiscount ?? 0,
  partnerId: coupon.agent,
  agent: agent ?? null,
  uses: stats?.uses ?? 0,
  unresolved: stats?.unresolved ?? 0,
  totalEarned: stats?.totalEarned ?? 0,
  createdAt: coupon.createdAt,
  updatedAt: coupon.updatedAt,
});

// Load historical usage by coupon ID even if the code or owner changed.
const loadRelated = async (coupons: CouponDocument[]) => {
  // Only use valid agent IDs.
  // This prevents old/broken coupon documents with a missing agent
  // from crashing the admin coupons API.
  const agentIds = coupons
    .map((coupon) => coupon.agent)
    .filter((agentId): agentId is mongoose.Types.ObjectId => Boolean(agentId));

  const agents =
    agentIds.length > 0
      ? await User.find({ _id: { $in: agentIds } }).select(
          "name role status registration +blockedAt",
        )
      : [];

  const agentById = new Map<string, AgentSummary>(
    agents.map((agent) => [
      agent._id.toString(),
      {
        _id: agent._id.toString(),
        name: agent.name,
        role: agent.role,
        status:
          agent.blockedAt ||
          agent.registration === "pending" ||
          agent.registration === "rejected"
            ? "inactive"
            : agent.status,
      },
    ]),
  );

  const groups = await usage(coupons.map((c) => c._id));
  const statsById = new Map(
    [...groups].map(([id, rows]) => [
      id,
      {
        uses: rows.length,
        unresolved: rows.filter((r) => r.commission == null).length,
        totalEarned: sum(rows, "commission"),
        totalDiscount: sum(rows, "discountAmount"),
      },
    ]),
  );
  return { agentById, statsById };
};
async function settings(
  body: Record<string, unknown>,
  previous?: CouponDocument,
) {
  const allServices = body.allServices ?? previous?.allServices ?? false;
  if (typeof allServices !== "boolean")
    throw new ValidationError("Invalid service selection.");
  let ids = body.serviceIds ?? previous?.serviceIds?.map(String);
  if (
    ids === undefined ||
    (!body.serviceIds && Array.isArray(ids) && !ids.length)
  )
    ids = [String((await Service.findOne({ code: "SAFAR_SURAKSHA" }))?._id)];
  if (
    !Array.isArray(ids) ||
    (!allServices &&
      (!ids.length ||
        !ids.every(
          (x) => typeof x === "string" && mongoose.isObjectIdOrHexString(x),
        ) ||
        (await Service.countDocuments({ _id: { $in: ids } })) !== ids.length))
  )
    throw new ValidationError("Select valid services.");
  const limit = (key: "maxUses" | "perCustomer") => {
    const v = body[key] === undefined ? previous?.[key] : body[key];
    if (v == null) return null;
    if (typeof v !== "number" || !Number.isSafeInteger(v) || v < 1)
      throw new ValidationError("Usage limits must be positive whole numbers.");
    return v;
  };
  const maxUses = limit("maxUses"),
    perCustomer = limit("perCustomer");
  if (maxUses && perCustomer && perCustomer > maxUses)
    throw new ValidationError("Customer limit exceeds total uses.");
  const expiresOn =
    body.expiresOn === undefined ? previous?.expiresOn : body.expiresOn;
  if (
    expiresOn != null &&
    (typeof expiresOn !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expiresOn) ||
      !Number.isFinite(Date.parse(expiresOn)) ||
      new Date(expiresOn).toISOString().slice(0, 10) !== expiresOn)
  )
    throw new ValidationError("Invalid expiry date.");
  return {
    allServices,
    serviceIds: allServices ? [] : ids,
    maxUses,
    perCustomer,
    expiresOn: expiresOn ?? null,
  };
}

// GET /api/admin/coupons   (newest first)
export const getCoupons: RequestHandler = async (_req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    const { agentById, statsById } = await loadRelated(coupons);

    res.status(200).json({
      success: true,
      coupons: coupons.map((coupon) =>
        formatCoupon(
          coupon,
          coupon.agent ? agentById.get(coupon.agent.toString()) : undefined,
          statsById.get(coupon._id.toString()),
        ),
      ),
    });
  } catch (error) {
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
//   - owner "agent": coupon belongs to one active agent whose commission follows Business Rules
export const createCoupon: RequestHandler = async (req, res) => {
  try {
    const body = asRecord(req.body);

    const code = readString(body["code"]).toUpperCase();

    if (!COUPON_CODE_PATTERN.test(code)) {
      throw new ValidationError(
        `Coupon code must be ${COUPON_LIMITS.CODE_MIN}-${COUPON_LIMITS.CODE_MAX} characters: letters, numbers, - or _.`,
      );
    }

    const owner = readString(body["owner"]) || "agent";

    if (owner !== "admin" && owner !== "agent") {
      throw new ValidationError("Please choose Agent or Admin.");
    }

    let agent: Pick<
      UserDocument,
      "_id" | "status" | "name" | "role" | "registration" | "blockedAt"
    > | null = null;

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
        blockedAt: null,
        registration: { $nin: ["pending", "rejected"] },
      });

      if (!agent) {
        throw new ValidationError("Please select an active agent.");
      }
    }

    const rawAmount = body.discountAmount ?? body["commissionAmount"];
    const commissionAmount =
      typeof rawAmount === "number" ? rawAmount : Number(readString(rawAmount));

    if (
      !Number.isFinite(commissionAmount) ||
      commissionAmount < 1 ||
      Math.abs(commissionAmount * 100 - Math.round(commissionAmount * 100)) >
        1e-6 ||
      commissionAmount > COUPON_LIMITS.COMMISSION_MAX
    ) {
      throw new ValidationError(
        "Enter at least ₹1 with up to two decimal places.",
      );
    }

    // Keep rupees + at most 2 decimals
    const roundedAmount = Math.round(commissionAmount * 100) / 100;

    const status = (readString(body["status"]) || "active") as CouponStatus;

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
      discountPaise: Math.round(roundedAmount * 100),
      ...(await settings(body)),
      status,
    });

    res.status(201).json({
      success: true,
      message: "Coupon created successfully.",
      coupon: formatCoupon(
        coupon,
        agent
          ? {
              _id: agent._id.toString(),
              name: agent.name,
              role: agent.role,
              status: agent.status,
            }
          : undefined,
        undefined,
      ),
    });
  } catch (error) {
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
        message:
          Object.values(error.errors)[0]?.message ?? "Invalid coupon data.",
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
export const getCouponById: RequestHandler = async (req, res) => {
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
      coupon: formatCoupon(
        coupon,
        coupon.agent ? agentById.get(coupon.agent.toString()) : undefined,
        statsById.get(coupon._id.toString()),
      ),
    });
  } catch (error) {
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
export const updateCoupon: RequestHandler = async (req, res) => {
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
      throw new ValidationError(
        `Coupon code must be ${COUPON_LIMITS.CODE_MIN}-${COUPON_LIMITS.CODE_MAX} characters: letters, numbers, - or _.`,
      );
    }

    const owner =
      readString(body["owner"]) || (coupon.agent ? "agent" : "admin");

    if (owner !== "admin" && owner !== "agent") {
      throw new ValidationError("Please choose Agent or Admin.");
    }

    let agent: Pick<
      UserDocument,
      "_id" | "status" | "name" | "role" | "registration" | "blockedAt"
    > | null = null;

    if (owner === "agent") {
      const agentId = readString(body["agentId"]);

      if (!agentId || !mongoose.isValidObjectId(agentId)) {
        throw new ValidationError("Please select an agent.");
      }

      agent = await User.findOne({
        _id: agentId,
        role: { $in: AGENT_ROLES },
      }).select("+blockedAt");

      if (!agent) {
        throw new ValidationError("Please select a valid agent.");
      }

      // Another agent must be active. The coupon's current agent may stay even if inactive now.
      const isCurrentAgent = coupon.agent?.toString() === agent._id.toString();

      if (
        !isCurrentAgent &&
        (agent.status !== USER_STATUS.ACTIVE ||
          agent.blockedAt ||
          agent.registration === "pending" ||
          agent.registration === "rejected")
      ) {
        throw new ValidationError("Please select an active agent.");
      }
    }

    const rawAmount = body.discountAmount ?? body["commissionAmount"];
    const commissionAmount =
      typeof rawAmount === "number" ? rawAmount : Number(readString(rawAmount));

    if (
      !Number.isFinite(commissionAmount) ||
      commissionAmount < 1 ||
      Math.abs(commissionAmount * 100 - Math.round(commissionAmount * 100)) >
        1e-6 ||
      commissionAmount > COUPON_LIMITS.COMMISSION_MAX
    ) {
      throw new ValidationError(
        "Enter at least ₹1 with up to two decimal places.",
      );
    }

    // Keep rupees + at most 2 decimals
    const roundedAmount = Math.round(commissionAmount * 100) / 100;

    const status = (readString(body["status"]) ||
      coupon.status) as CouponStatus;

    if (!COUPON_STATUSES.includes(status)) {
      throw new ValidationError("Please choose a valid status.");
    }

    // A changed code must not be used by another coupon
    if (
      code !== coupon.code &&
      (await Coupon.exists({ code, _id: { $ne: coupon._id } }))
    ) {
      res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
      return;
    }

    coupon.code = code;
    coupon.agent = agent ? agent._id : null;
    coupon.commissionAmount = roundedAmount;
    coupon.discountPaise = Math.round(roundedAmount * 100);
    coupon.set(await settings(body, coupon));
    coupon.status = status;

    await coupon.save();

    const { agentById, statsById } = await loadRelated([coupon]);

    res.status(200).json({
      success: true,
      message: "Coupon updated successfully.",
      coupon: formatCoupon(
        coupon,
        coupon.agent ? agentById.get(coupon.agent.toString()) : undefined,
        statsById.get(coupon._id.toString()),
      ),
    });
  } catch (error) {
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
        message:
          Object.values(error.errors)[0]?.message ?? "Invalid coupon data.",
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
export const updateCouponStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({ success: false, message: "Invalid coupon id." });
      return;
    }

    const status = readString(asRecord(req.body)["status"]) as CouponStatus;

    if (!COUPON_STATUSES.includes(status)) {
      res
        .status(400)
        .json({ success: false, message: "Please choose a valid status." });
      return;
    }

    const coupon = await Coupon.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    );

    if (!coupon) {
      res.status(404).json({ success: false, message: "Coupon not found." });
      return;
    }

    const { agentById, statsById } = await loadRelated([coupon]);

    res.status(200).json({
      success: true,
      message: `Coupon marked as ${status}.`,
      coupon: formatCoupon(
        coupon,
        coupon.agent ? agentById.get(coupon.agent.toString()) : undefined,
        statsById.get(coupon._id.toString()),
      ),
    });
  } catch (error) {
    console.error("Update coupon status error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};
