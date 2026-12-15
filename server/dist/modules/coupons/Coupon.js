//
// Agent referral coupons. Stored in the "coupons" collection.
//
// An admin creates a coupon for one agent (on-role or off-role) and sets the amount that
// agent earns. When a driver enters the code on the "Buy Plan" checkout and places the
// order, that amount is recorded on the application as the agent's commission.
//
//   code              unique, upper-case (what the driver types)
//   agent             ref -> User (role: on_role_agent / off_role_agent), or null for an
//                     ADMIN coupon (created by the admin for everyone; no agent earns commission)
//   commissionAmount  rupees the agent earns each time the coupon is used on an order
//   status            "active" | "inactive" (inactive coupons are rejected at checkout)
import mongoose from "mongoose";
export const COUPON_STATUSES = ["active", "inactive"];
export const COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
export const COUPON_LIMITS = Object.freeze({
    CODE_MIN: 3,
    CODE_MAX: 30,
    COMMISSION_MAX: 1_000_000,
});
const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, "Coupon code is required."],
        unique: true,
        trim: true,
        uppercase: true,
        match: [
            COUPON_CODE_PATTERN,
            "Coupon code may only contain letters, numbers, - and _.",
        ],
    },
    agent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
        index: true,
    },
    commissionAmount: {
        type: Number,
        required: [true, "Amount is required."],
        min: [1, "Amount must be greater than 0."],
        max: [COUPON_LIMITS.COMMISSION_MAX, "Amount is too high."],
    },
    serviceIds: {
        type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
        default: undefined,
    },
    discountPaise: { type: Number, min: 0, validate: Number.isSafeInteger },
    status: {
        type: String,
        enum: { values: COUPON_STATUSES, message: "Invalid status." },
        default: "active",
        index: true,
    },
}, {
    timestamps: true,
    collection: "coupons",
});
couponSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeCoupon } = ret;
        return safeCoupon;
    },
});
const Coupon = mongoose.model("Coupon", couponSchema);
export default Coupon;
//# sourceMappingURL=Coupon.js.map