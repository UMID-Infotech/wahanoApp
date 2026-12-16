// Legacy followUps are read only as a fallback for pre-existing enquiries.
import mongoose from "mongoose";
import { ROLE_VALUES } from "../../constants/roles.js";
export const FOLLOW_UP_STATUSES = [
    "connected",
    "not_connected",
    "busy",
    "switched_off",
    "wrong_number",
    "call_back_later",
    "not_interested",
];
// "new" = nobody has tried to call yet
export const ENQUIRY_STATUSES = ["new", ...FOLLOW_UP_STATUSES];
export const ENQUIRY_LIMITS = Object.freeze({
    NAME_MIN: 2,
    NAME_MAX: 100,
    REMARK_MAX: 1000,
});
// 10-digit Indian mobile number (starts with 6-9)
export const ENQUIRY_PHONE_PATTERN = /^[6-9]\d{9}$/;
const followUpSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: { values: FOLLOW_UP_STATUSES, message: "Invalid call status." },
        required: [true, "Call status is required."],
    },
    remark: {
        type: String,
        trim: true,
        default: "",
        maxlength: ENQUIRY_LIMITS.REMARK_MAX,
    },
    calledBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    calledByName: { type: String, required: true, trim: true },
    calledByRole: { type: String, enum: ROLE_VALUES, required: true },
    createdAt: { type: Date, default: Date.now },
}, 
// Keep the default _id so a single follow-up can be identified in the UI
{ _id: true });
const callbackEnquirySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required."],
        trim: true,
        minlength: ENQUIRY_LIMITS.NAME_MIN,
        maxlength: ENQUIRY_LIMITS.NAME_MAX,
    },
    phone: {
        type: String,
        required: [true, "Mobile number is required."],
        trim: true,
        match: [
            ENQUIRY_PHONE_PATTERN,
            "Please enter a valid 10-digit mobile number.",
        ],
        index: true,
    },
    status: {
        type: String,
        enum: { values: ENQUIRY_STATUSES, message: "Invalid status." },
        default: "new",
        index: true,
    },
    assignedFranchise: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
    },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    assignedAt: Date,
    lastUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    lastUpdatedByName: String,
    comment: { type: String, maxlength: ENQUIRY_LIMITS.REMARK_MAX },
    followUps: { type: [followUpSchema], default: [] },
    lastFollowUpAt: { type: Date, default: null },
}, {
    timestamps: true,
    collection: "callbackenquiries",
});
callbackEnquirySchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeEnquiry } = ret;
        return safeEnquiry;
    },
});
const CallbackEnquiry = mongoose.model("CallbackEnquiry", callbackEnquirySchema);
export default CallbackEnquiry;
//# sourceMappingURL=CallbackEnquiry.js.map