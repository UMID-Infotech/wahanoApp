// commissionAmount is a legacy INR discount mirror. Partner earnings are stored on sales.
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
    allServices: Boolean,
    expiresOn: String,
    maxUses: {
        type: Number,
        min: 1,
        validate: (v) => v == null || Number.isSafeInteger(v),
    },
    perCustomer: {
        type: Number,
        min: 1,
        validate: (v) => v == null || Number.isSafeInteger(v),
    },
    revision: Number,
    holds: {
        type: [{ _id: false, key: String, customer: String, until: Date }],
        default: undefined,
        select: false,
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
couponSchema.index({ "holds.key": 1 }, { sparse: true });
couponSchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeCoupon } = ret;
        return safeCoupon;
    },
});
const Coupon = mongoose.model("Coupon", couponSchema);
export default Coupon;
//# sourceMappingURL=Coupon.js.map