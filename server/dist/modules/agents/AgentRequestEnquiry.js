//
// One document per "Become an agent" enquiry submitted from /safar-suraksha/become-agent.
// Stored in the "agentrequestenquiries" collection.
//
// Form fields:      name, email, phone, message
// Admin follow-up:  followUpStatus ("pending" | "connected" | "not_connected"),
//                   followUpMessage (what was discussed — required when "connected"),
//                   followUpUpdatedAt
import mongoose from "mongoose";
export const FOLLOW_UP_STATUSES = [
    "pending",
    "connected",
    "not_connected",
];
export const AGENT_REQUEST_LIMITS = Object.freeze({
    NAME_MIN: 2,
    NAME_MAX: 100,
    EMAIL_MAX: 254,
    MESSAGE_MIN: 5,
    MESSAGE_MAX: 1000,
    FOLLOW_UP_MESSAGE_MAX: 1000,
});
// 10-digit Indian mobile number (starts with 6-9)
export const PHONE_PATTERN = /^[6-9]\d{9}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const agentRequestEnquirySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required."],
        trim: true,
        minlength: AGENT_REQUEST_LIMITS.NAME_MIN,
        maxlength: AGENT_REQUEST_LIMITS.NAME_MAX,
    },
    email: {
        type: String,
        required: [true, "Email is required."],
        trim: true,
        lowercase: true,
        maxlength: AGENT_REQUEST_LIMITS.EMAIL_MAX,
        match: [EMAIL_PATTERN, "Enter a valid email address."],
    },
    phone: {
        type: String,
        required: [true, "Contact number is required."],
        trim: true,
        match: [PHONE_PATTERN, "Enter a valid 10-digit mobile number."],
        index: true,
    },
    message: {
        type: String,
        required: [true, "Message is required."],
        trim: true,
        minlength: AGENT_REQUEST_LIMITS.MESSAGE_MIN,
        maxlength: AGENT_REQUEST_LIMITS.MESSAGE_MAX,
    },
    followUpStatus: {
        type: String,
        enum: {
            values: FOLLOW_UP_STATUSES,
            message: "Invalid follow-up status.",
        },
        default: "pending",
        index: true,
    },
    followUpMessage: {
        type: String,
        trim: true,
        default: "",
        maxlength: AGENT_REQUEST_LIMITS.FOLLOW_UP_MESSAGE_MAX,
    },
    followUpUpdatedAt: {
        type: Date,
    },
}, {
    timestamps: true,
    collection: "agentrequestenquiries",
});
agentRequestEnquirySchema.set("toJSON", {
    transform: (_doc, ret) => {
        const { __v: _version, ...safeEnquiry } = ret;
        return safeEnquiry;
    },
});
agentRequestEnquirySchema.pre("save", function () {
    this.$locals.newRequest = this.isNew;
});
agentRequestEnquirySchema.post("save", async function (doc) {
    if (!doc.$locals.newRequest)
        return;
    const { alertAdmin } = await import("../notifications/business.js");
    await alertAdmin("partner.enquiry", String(doc._id), "New partner enquiry", "Partner enquiries · " + doc._id);
});
const AgentRequestEnquiry = mongoose.model("AgentRequestEnquiry", agentRequestEnquirySchema);
export default AgentRequestEnquiry;
//# sourceMappingURL=AgentRequestEnquiry.js.map