import { randomUUID } from "node:crypto";
import User from "../users/User.js";
import Agent from "../agents/Agent.js";
import { settings } from "../notifications/settings.js";
import { enqueueEmail } from "../notifications/email.js";
import { partnerNotice } from "../notifications/partner.js";
import mongoose from "mongoose";
import { ROLES } from "../../constants/roles.js";
import CallbackEnquiry, { ENQUIRY_LIMITS, ENQUIRY_PHONE_PATTERN, FOLLOW_UP_STATUSES, } from "./CallbackEnquiry.js";
class ValidationError extends Error {
}
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91"))
        return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0"))
        return digits.slice(1);
    return digits;
};
// Same phone number sent again within this time is treated as a double click, not a new lead
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;
const SUCCESS_MESSAGE = "Thank you! Our team will call you shortly.";
const scope = (user) => user.role === ROLES.ADMIN || user.role === ROLES.ON_ROLE_AGENT
    ? {}
    : { assignedFranchise: user._id };
const formatEnquiry = (e) => {
    const legacy = e.followUps?.at(-1);
    return {
        _id: e._id,
        name: e.name,
        phone: e.phone,
        status: e.status,
        assignedFranchise: e.assignedFranchise ?? null,
        comment: e.comment ?? legacy?.remark ?? "",
        lastUpdatedByName: e.lastUpdatedByName ?? legacy?.calledByName ?? "",
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
    };
};
const eligible = {
    role: ROLES.OFF_ROLE_AGENT,
    status: "active",
    blockedAt: null,
    registration: { $nin: ["pending", "rejected"] },
};
const sendError = (res, error, label) => {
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
    console.error(`${label}:`, error);
    res.status(500).json({
        success: false,
        message: "Internal server error.",
    });
};
// POST /api/enquiries   (public — Contact section on /wahano-safar-suraksha)
// body: { name, phone, website }   — `website` is a hidden anti-spam field, always "" for real visitors
export const createEnquiry = async (req, res) => {
    try {
        const body = asRecord(req.body);
        // Honeypot: real visitors never see or fill this field, bots usually do.
        // Pretend it worked, but don't save anything.
        if (readString(body["website"])) {
            res.status(201).json({ success: true, message: SUCCESS_MESSAGE });
            return;
        }
        const name = readString(body["name"]);
        const phone = normalizePhone(readString(body["phone"]));
        if (name.length < ENQUIRY_LIMITS.NAME_MIN ||
            name.length > ENQUIRY_LIMITS.NAME_MAX) {
            throw new ValidationError("Please enter your name.");
        }
        if (!ENQUIRY_PHONE_PATTERN.test(phone)) {
            throw new ValidationError("Please enter a valid 10-digit mobile number.");
        }
        const recentlySent = await CallbackEnquiry.exists({
            phone,
            createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
        });
        if (!recentlySent) {
            const item = await CallbackEnquiry.create({ name, phone });
            if (settings.mode !== "disabled")
                await enqueueEmail({
                    key: String(item._id),
                    event: "admin.enquiry.created",
                    title: "New callback enquiry",
                    summary: "Open Enquiries in the Wahano admin panel to review and assign this request.",
                    at: item.createdAt,
                }, settings).catch(() => console.error("[notifications] Enquiry notice could not be queued", item._id));
        }
        res.status(201).json({ success: true, message: SUCCESS_MESSAGE });
    }
    catch (error) {
        sendError(res, error, "Create enquiry error");
    }
};
// GET /api/admin/enquiries  and  GET /api/agent/enquiries   (newest first)
export const getEnquiries = async (req, res) => {
    try {
        const admin = req.user.role === ROLES.ADMIN;
        const rows = await CallbackEnquiry.find(scope(req.user))
            .slice("followUps", -1)
            .sort({ createdAt: -1, _id: -1 });
        const owners = [
            ...new Set(rows.flatMap((e) => e.assignedFranchise ? [String(e.assignedFranchise)] : [])),
        ];
        const people = await User.find(admin
            ? { $or: [eligible, { _id: { $in: owners } }] }
            : { _id: { $in: owners } }).select("name status role +blockedAt registration");
        const locations = admin
            ? await Agent.find({ user: { $in: people.map((p) => p._id) } }).select("user city state")
            : [];
        const byId = new Map(locations.map((l) => [
            String(l.user),
            [l.city, l.state].filter(Boolean).join(", "),
        ]));
        res.set("Cache-Control", "private, no-store").json({
            success: true,
            enquiries: rows.map(formatEnquiry),
            franchises: people.map((p) => ({
                _id: p._id,
                name: p.name,
                location: byId.get(String(p._id)) ?? "",
                available: admin &&
                    p.role === eligible.role &&
                    p.status === "active" &&
                    !p.blockedAt &&
                    p.registration !== "pending" &&
                    p.registration !== "rejected",
            })),
        });
    }
    catch (error) {
        sendError(res, error, "Get enquiries error");
    }
};
// POST /api/admin/enquiries/:id/follow-ups  and  POST /api/agent/enquiries/:id/follow-ups
// body: { status, remark }
//   - status  one of FOLLOW_UP_STATUSES
//   - remark  what was discussed (required when the status is "connected")
// Who called (user id, name and role) is taken from the logged-in user — not from the request body.
export const addFollowUp = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            res
                .status(401)
                .json({ success: false, message: "Authentication required." });
            return;
        }
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            throw new ValidationError("Invalid enquiry id.");
        }
        const body = asRecord(req.body);
        const status = readString(body["status"]);
        if (!FOLLOW_UP_STATUSES.includes(status)) {
            throw new ValidationError("Please choose a valid call status.");
        }
        const remark = readString(body["remark"]);
        if (remark.length > ENQUIRY_LIMITS.REMARK_MAX) {
            throw new ValidationError(`Remark must be ${ENQUIRY_LIMITS.REMARK_MAX} characters or less.`);
        }
        if (status === "connected" && !remark) {
            throw new ValidationError("Please write a remark about the conversation.");
        }
        if (typeof body.remark !== "string" && body.remark !== undefined)
            throw new ValidationError("Invalid comment.");
        const revision = body.updatedAt;
        if (revision !== undefined &&
            (typeof revision !== "string" || !Number.isFinite(Date.parse(revision))))
            throw new ValidationError("Invalid revision.");
        const filter = { _id: id, ...scope(user) };
        const enquiry = await CallbackEnquiry.findOneAndUpdate({
            ...filter,
            ...(typeof revision === "string"
                ? { updatedAt: new Date(revision) }
                : {}),
        }, {
            $set: {
                status,
                comment: remark,
                lastFollowUpAt: new Date(),
                lastUpdatedBy: user._id,
                lastUpdatedByName: user.name,
            },
        }, { returnDocument: "after", runValidators: true }).slice("followUps", -1);
        if (!enquiry && revision && (await CallbackEnquiry.exists(filter))) {
            res.status(409).json({
                success: false,
                message: "This enquiry changed. Reopen it to review the latest comment.",
            });
            return;
        }
        res.locals.change = { action: "update", target: id };
        if (!enquiry) {
            res.status(404).json({ success: false, message: "Enquiry not found." });
            return;
        }
        res.status(201).json({
            success: true,
            message: "Enquiry updated.",
            enquiry: formatEnquiry(enquiry),
        });
    }
    catch (error) {
        sendError(res, error, "Add follow-up error");
    }
};
// Called only through the protected admin router. Each change returns its actual previous owner.
export const assignEnquiries = async (req, res) => {
    try {
        const { ids, franchiseId } = asRecord(req.body);
        const valid = (v) => typeof v === "string" && /^[0-9a-f]{24}$/.test(v);
        if (!Array.isArray(ids) ||
            !ids.length ||
            ids.length > 100 ||
            !ids.every(valid) ||
            new Set(ids).size !== ids.length ||
            !(franchiseId === null || valid(franchiseId)))
            throw new ValidationError("Choose 1–100 distinct enquiries and a valid franchise.");
        const owner = franchiseId
            ? await User.findOne({ ...eligible, _id: franchiseId }).select("_id email")
            : null;
        if (franchiseId && !owner)
            throw new ValidationError("Choose an active franchise.");
        if ((await CallbackEnquiry.countDocuments({ _id: { $in: ids } })) !==
            ids.length)
            throw new ValidationError("Some enquiries are unavailable. Refresh the list.");
        const previous = new Set();
        const batch = randomUUID();
        let changed = 0;
        for (const id of ids) {
            const old = await CallbackEnquiry.findOneAndUpdate({ _id: id, assignedFranchise: { $ne: franchiseId } }, {
                $set: {
                    assignedFranchise: franchiseId,
                    assignedBy: req.user._id,
                    assignedAt: new Date(),
                    lastUpdatedBy: req.user._id,
                    lastUpdatedByName: req.user.name,
                },
            }, { returnDocument: "before", projection: { assignedFranchise: 1 } });
            if (!old)
                continue;
            changed++;
            if (old.assignedFranchise)
                previous.add(String(old.assignedFranchise));
        }
        if (changed && owner)
            await partnerNotice(owner, "enquiry.assigned", batch, "New callback assignment", "Open Enquiries in your panel to see your assigned requests.");
        if (previous.size) {
            const removed = await User.find({
                _id: { $in: [...previous] },
                role: ROLES.OFF_ROLE_AGENT,
            }).select("_id email");
            for (const user of removed)
                await partnerNotice(user, "enquiry.removed", batch, "Callback assignment removed", "Your assignment list has changed. Check Enquiries for your current requests.");
        }
        res.locals.change = {
            action: owner ? "assign" : "unassign",
            target: batch,
            after: { changed },
        };
        res.json({ success: true, changed });
    }
    catch (error) {
        sendError(res, error, "Assignment error");
    }
};
//# sourceMappingURL=enquiryController.js.map