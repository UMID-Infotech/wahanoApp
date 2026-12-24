import mongoose from "mongoose";
import AgentRequestEnquiry, { AGENT_REQUEST_LIMITS, } from "./AgentRequestEnquiry.js";
class ValidationError extends Error {
}
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
// Public partner interest only. Account creation remains on /register.
export const createPartnerEnquiry = async (req, res) => {
    const body = asRecord(req.body);
    try {
        // Only allow contact fields. The schema validates and defaults to pending.
        await AgentRequestEnquiry.create({
            name: readString(body["name"]),
            email: readString(body["email"]),
            phone: readString(body["phone"]),
            message: readString(body["message"]),
        });
        res.status(201).json({ success: true, message: "Partner enquiry received." });
    }
    catch (error) {
        if (error instanceof mongoose.Error.ValidationError) {
            res.status(400).json({
                success: false,
                message: "Check your name, email, mobile number and message.",
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: "Unable to save your enquiry. Please try again.",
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