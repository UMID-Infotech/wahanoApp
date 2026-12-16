//
// Looks up an agent referral coupon. Used by:
//   - POST /api/safar-suraksha/applications/validate-coupon  (the "Apply coupon" button)
//   - POST /api/safar-suraksha/applications                  (checked again when the order is placed)
import { ROLES, USER_STATUS } from "../../constants/roles.js";
import Coupon from "./Coupon.js";
import User from "../users/User.js";
// A coupon problem that is safe to show to the customer
export class CouponError extends Error {
}
export const normalizeCouponCode = (value) => typeof value === "string" ? value.trim().toUpperCase() : "";
// A coupon works only when it is active AND (for agent coupons) its agent still exists as an
// active agent. Admin coupons have no agent, so there is nothing more to check.
export const findUsableCoupon = async (rawCode) => {
    const code = normalizeCouponCode(rawCode);
    if (!code)
        throw new CouponError("Please enter a coupon code.");
    const coupon = await Coupon.findOne({ code, status: "active" });
    if (!coupon)
        throw new CouponError("This coupon code is not valid.");
    if (!coupon.agent)
        return { coupon, agent: null };
    const agent = await User.findOne({
        _id: coupon.agent,
        role: { $in: [ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT] },
        status: USER_STATUS.ACTIVE,
        blockedAt: null,
        registration: { $nin: ["pending", "rejected"] },
    });
    if (!agent)
        throw new CouponError("This coupon code is not valid.");
    return { coupon, agent };
};
//# sourceMappingURL=couponService.js.map