//
// Looks up an agent referral coupon. Used by:
//   - POST /api/safar-suraksha/applications/validate-coupon  (the "Apply coupon" button)
//   - POST /api/safar-suraksha/applications                  (checked again when the order is placed)

import Service from "../services/Service.js";
import { ROLES, USER_STATUS } from "../../constants/roles.js";
import Coupon, { type CouponDocument } from "./Coupon.js";
import User, { type UserDocument } from "../users/User.js";

// A coupon problem that is safe to show to the customer
export class CouponError extends Error {}

export const normalizeCouponCode = (value: unknown): string =>
  typeof value === "string" ? value.trim().toUpperCase() : "";

export interface CouponLookup {
  coupon: CouponDocument;
  agent: UserDocument | null; // null for admin coupons
}

// A coupon works only when it is active AND (for agent coupons) its agent still exists as an
// active agent. Admin coupons have no agent, so there is nothing more to check.
export const findUsableCoupon = async (
  rawCode: unknown,
  serviceCode = "SAFAR_SURAKSHA",
): Promise<CouponLookup> => {
  const code = normalizeCouponCode(rawCode);

  if (!code) throw new CouponError("Please enter a coupon code.");

  const coupon = await Coupon.findOne({ code, status: "active" });

  if (!coupon) throw new CouponError("This coupon code is not valid.");

  if (expired(coupon)) throw new CouponError("This coupon has expired.");
  if (!coupon.allServices) {
    const allowed = coupon.serviceIds?.length
      ? await Service.exists({
          code: serviceCode,
          _id: { $in: coupon.serviceIds },
        })
      : serviceCode === "SAFAR_SURAKSHA";
    if (!allowed)
      throw new CouponError("This coupon is not available for this service.");
  }
  if (!coupon.agent) return { coupon, agent: null };

  const agent = await User.findOne({
    _id: coupon.agent,
    role: { $in: [ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT] },
    status: USER_STATUS.ACTIVE,
    blockedAt: null,
    registration: { $nin: ["pending", "rejected"] },
  });

  if (!agent) throw new CouponError("This coupon code is not valid.");

  return { coupon, agent };
};

export const expired = (coupon: { expiresOn?: string | null }) =>
  !!coupon.expiresOn &&
  coupon.expiresOn < new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const discount = (coupon: {
  discountPaise?: number;
  commissionAmount: number;
}) =>
  coupon.discountPaise != null
    ? coupon.discountPaise / 100
    : coupon.commissionAmount;
