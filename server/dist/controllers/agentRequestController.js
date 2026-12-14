import mongoose from "mongoose";
import AgentRequestEnquiry, { AGENT_REQUEST_LIMITS, EMAIL_PATTERN, PHONE_PATTERN, } from "../models/AgentRequestEnquiry.js";
// The same person can't send another request from the same number within this time
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
class ValidationError extends Error {
}
const asRecord = (value) => typeof value === "object" && value !== null ? value : {};
const readString = (value) => (typeof value === "string" ? value.trim() : "");
// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91"))
        return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0"))
        return digits.slice(1);
    return digits;
};
// POST /api/agent-requests   (public — "Become an agent" form on /insurance/become-agent)
export const createAgentRequest = async (req, res) => {
    try {
        const body = asRecord(req.body);
        // Honeypot: real visitors never see or fill this hidden field, bots usually do.
        // Pretend it worked, but don't save anything.
        if (readString(body["website"])) {
            res.status(201).json({
                success: true,
                message: "Your request has been received.",
            });
            return;
        }
        const name = readString(body["name"]);
        const email = readString(body["email"]).toLowerCase();
        const phone = normalizePhone(readString(body["phone"]));
        const message = readString(body["message"]);
        if (name.length < AGENT_REQUEST_LIMITS.NAME_MIN ||
            name.length > AGENT_REQUEST_LIMITS.NAME_MAX) {
            throw new ValidationError("Please enter your full name.");
        }
        if (!EMAIL_PATTERN.test(email) || email.length > AGENT_REQUEST_LIMITS.EMAIL_MAX) {
            throw new ValidationError("Please enter a valid email address.");
        }
        if (!PHONE_PATTERN.test(phone)) {
            throw new ValidationError("Please enter a valid 10-digit mobile number.");
        }
        if (message.length < AGENT_REQUEST_LIMITS.MESSAGE_MIN ||
            message.length > AGENT_REQUEST_LIMITS.MESSAGE_MAX) {
            throw new ValidationError(`Message must be between ${AGENT_REQUEST_LIMITS.MESSAGE_MIN} and ${AGENT_REQUEST_LIMITS.MESSAGE_MAX} characters.`);
        }
        // Stops double-clicks and repeat spam from the same number
        const recent = await AgentRequestEnquiry.exists({
            phone,
            createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
        });
        if (recent) {
            res.status(429).json({
                success: false,
                message: "We have already received your request. Our team will contact you soon.",
            });
            return;
        }
        await AgentRequestEnquiry.create({ name, email, phone, message });
        res.status(201).json({
            success: true,
            message: "Your request has been received. The Wahano team will contact you soon.",
        });
    }
    catch (error) {
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0]?.message ?? "Invalid request data.",
            });
            return;
        }
        console.error("Create agent request error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// GET /api/admin/agent-requests   (admin — newest first)
export const getAgentRequests = async (_req, res) => {
    try {
        const enquiries = await AgentRequestEnquiry.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            enquiries,
        });
    }
    catch (error) {
        console.error("Get agent requests error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// PATCH /api/admin/agent-requests/:id/follow-up   (:id is the MongoDB _id)
// body: { status: "connected" | "not_connected", message?: string }
//   - "connected"     -> message is required (what was discussed)
//   - "not_connected" -> message is cleared
export const updateAgentRequestFollowUp = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid enquiry id.",
            });
            return;
        }
        const body = asRecord(req.body);
        const status = readString(body["status"]);
        const message = readString(body["message"]);
        if (status !== "connected" && status !== "not_connected") {
            throw new ValidationError("Please choose Connected or Not connected.");
        }
        if (status === "connected" && !message) {
            throw new ValidationError("Please add a message about the conversation.");
        }
        if (message.length > AGENT_REQUEST_LIMITS.FOLLOW_UP_MESSAGE_MAX) {
            throw new ValidationError(`Message must be ${AGENT_REQUEST_LIMITS.FOLLOW_UP_MESSAGE_MAX} characters or less.`);
        }
        const enquiry = await AgentRequestEnquiry.findById(id);
        if (!enquiry) {
            res.status(404).json({
                success: false,
                message: "Enquiry not found.",
            });
            return;
        }
        enquiry.followUpStatus = status;
        enquiry.followUpMessage = status === "connected" ? message : "";
        enquiry.followUpUpdatedAt = new Date();
        await enquiry.save();
        res.status(200).json({
            success: true,
            message: "Follow-up updated successfully.",
            enquiry,
        });
    }
    catch (error) {
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        console.error("Update agent request follow-up error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
//# sourceMappingURL=agentRequestController.js.map