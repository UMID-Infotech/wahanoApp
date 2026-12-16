import { partnerNotice } from "../notifications/partner.js";
import { isRestricted } from "../operations/accessPolicy.js";
import mongoose from "mongoose";
import { ROLES, USER_STATUS, } from "../../constants/roles.js";
import Agent, { AGENT_LIMITS, EMAIL_PATTERN, PHONE_PATTERN, } from "./Agent.js";
import Coupon, { COUPON_CODE_PATTERN, COUPON_LIMITS, COUPON_STATUSES, } from "../coupons/Coupon.js";
import User from "../users/User.js";
// Agents created from the public "Become an agent" form get this role.
// (An admin can still see and manage both agent roles in the admin panel.)
const PUBLIC_SIGNUP_ROLE = ROLES.OFF_ROLE_AGENT;
const AGENT_ROLES = [ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT];
// The only statuses an admin can switch an agent between
const SETTABLE_STATUSES = [
    USER_STATUS.ACTIVE,
    USER_STATUS.INACTIVE,
];
class ValidationError extends Error {
}
const asRecord = (value) => typeof value === "object" && value !== null
    ? value
    : {};
const readString = (value) => typeof value === "string" ? value.trim() : "";
// Passwords are kept exactly as typed (no trimming)
const readRaw = (value) => typeof value === "string" ? value : "";
// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91"))
        return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0"))
        return digits.slice(1);
    return digits;
};
const isDuplicateKeyError = (error) => typeof error === "object" &&
    error !== null &&
    error.code === 11000;
const DUPLICATE_MESSAGE = "An account with this email or mobile number already exists.";
// Shape sent to the admin panel: User fields + the Agent document + the agent's coupon
const formatAgent = (user, agent, coupon) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    role: user.role,
    status: user.status,
    message: agent?.message ?? "",
    state: agent?.state ?? "",
    city: agent?.city ?? "",
    coupon: coupon
        ? {
            code: coupon.code,
            discountAmount: coupon.discountPaise != null
                ? coupon.discountPaise / 100
                : coupon.commissionAmount,
            status: coupon.status,
        }
        : null,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});
class ConflictError extends Error {
}
// Validates the fields shared by the public form and the admin forms.
// `passwordRequired` is false on the admin "Edit agent" page: a blank password keeps the current one.
const readAgentFields = (body, passwordRequired = true) => {
    const name = readString(body["name"]);
    const email = readString(body["email"]).toLowerCase();
    const phone = normalizePhone(readString(body["phone"]));
    const password = readRaw(body["password"]);
    const message = readString(body["message"]);
    const state = readString(body["state"]);
    const city = readString(body["state"]) ? readString(body["city"]) : "";
    if (state.length > AGENT_LIMITS.LOCATION_MAX ||
        city.length > AGENT_LIMITS.LOCATION_MAX) {
        throw new ValidationError("Please choose a valid state and city.");
    }
    if (name.length < AGENT_LIMITS.NAME_MIN ||
        name.length > AGENT_LIMITS.NAME_MAX) {
        throw new ValidationError("Please enter the full name.");
    }
    if (!EMAIL_PATTERN.test(email) || email.length > AGENT_LIMITS.EMAIL_MAX) {
        throw new ValidationError("Please enter a valid email address.");
    }
    if (!PHONE_PATTERN.test(phone)) {
        throw new ValidationError("Please enter a valid 10-digit mobile number.");
    }
    const checkPassword = passwordRequired || password.length > 0;
    if (checkPassword &&
        (password.length < AGENT_LIMITS.PASSWORD_MIN ||
            password.length > AGENT_LIMITS.PASSWORD_MAX)) {
        throw new ValidationError(`Password must be between ${AGENT_LIMITS.PASSWORD_MIN} and ${AGENT_LIMITS.PASSWORD_MAX} characters.`);
    }
    if (message.length < AGENT_LIMITS.MESSAGE_MIN ||
        message.length > AGENT_LIMITS.MESSAGE_MAX) {
        throw new ValidationError(`Message must be between ${AGENT_LIMITS.MESSAGE_MIN} and ${AGENT_LIMITS.MESSAGE_MAX} characters.`);
    }
    return { name, email, phone, password, message, state, city };
};
// Coupon that is created together with the agent on the admin "Add agent" page
const readCouponFields = (body) => {
    const code = readString(body["couponCode"]).toUpperCase();
    if (!COUPON_CODE_PATTERN.test(code)) {
        throw new ValidationError(`Coupon code must be ${COUPON_LIMITS.CODE_MIN}-${COUPON_LIMITS.CODE_MAX} characters: letters, numbers, - or _.`);
    }
    const rawDiscount = body["discountAmount"];
    const discount = typeof rawDiscount === "number"
        ? rawDiscount
        : Number(readString(rawDiscount));
    if (!Number.isFinite(discount) ||
        discount <= 0 ||
        discount > COUPON_LIMITS.COMMISSION_MAX) {
        throw new ValidationError("Please enter a valid discount greater than 0.");
    }
    const status = (readString(body["couponStatus"]) || "active");
    if (!COUPON_STATUSES.includes(status)) {
        throw new ValidationError("Please choose a valid coupon status.");
    }
    // Keep rupees + at most 2 decimals
    return { code, discountAmount: Math.round(discount * 100) / 100, status };
};
// Creates the User + the Agent document. If the Agent document fails, the User is
// removed again, so there are never half-created agents.
const createAgentAccount = async (fields, role, status, registering = false) => {
    if (await isRestricted(fields.phone))
        throw new ValidationError("This mobile number is blocked.");
    // Friendly duplicate check (the unique indexes on User are the real safety net)
    const existing = await User.exists({
        $or: [{ email: fields.email }, { phone: fields.phone }],
    });
    if (existing)
        throw new ConflictError(DUPLICATE_MESSAGE);
    let user = null;
    try {
        // Password is hashed by the pre-save hook in the User model
        user = await User.create({
            name: fields.name,
            email: fields.email,
            phone: fields.phone,
            password: fields.password,
            ...(registering ? { registration: "pending" } : {}),
            role,
            status,
        });
        const agent = await Agent.create({
            user: user._id,
            message: fields.message,
            state: fields.state,
            city: fields.city,
        });
        return { user, agent };
    }
    catch (error) {
        if (user)
            await User.deleteOne({ _id: user._id });
        throw error;
    }
};
// Turns any error into the right JSON response
const sendError = (res, error, label) => {
    if (error instanceof ValidationError) {
        res.status(400).json({ success: false, message: error.message });
        return;
    }
    if (error instanceof ConflictError) {
        res.status(409).json({ success: false, message: error.message });
        return;
    }
    if (isDuplicateKeyError(error)) {
        res.status(409).json({ success: false, message: DUPLICATE_MESSAGE });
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
// POST /api/agents/register   (public — "Become an agent" form on /safar-suraksha/become-agent)
// Creates a User (status "inactive") + an Agent document with the extra details.
export const registerAgent = async (req, res) => {
    try {
        const body = asRecord(req.body);
        // Honeypot: real visitors never see or fill this hidden field, bots usually do.
        // Pretend it worked, but don't save anything.
        if (readString(body["website"])) {
            res.status(201).json({
                success: true,
                message: "Your registration has been received.",
            });
            return;
        }
        const fields = readAgentFields(body);
        const { user } = await createAgentAccount(fields, PUBLIC_SIGNUP_ROLE, USER_STATUS.INACTIVE, true);
        await partnerNotice(user, "registration.requested", String(user._id), "Franchise registration received", "Your registration is awaiting review.", true);
        res.status(201).json({
            success: true,
            message: "Your registration has been received. The Wahano team will review and activate it.",
        });
    }
    catch (error) {
        sendError(res, error, "Register agent error");
    }
};
// POST /api/admin/agents   (admin — "Add agent" page)
// body: { name, email, phone, password, message, state, city, role, status?,
//         couponCode, discountAmount, couponStatus? }
//   - role   must be "on_role_agent" or "off_role_agent"
//   - status "active" (default) or "inactive"
//   - the coupon is saved in the same "coupons" collection the /admin/coupons pages use
export const createAgentByAdmin = async (req, res) => {
    try {
        const body = asRecord(req.body);
        const fields = readAgentFields(body);
        const role = readString(body["role"]);
        if (!AGENT_ROLES.includes(role)) {
            throw new ValidationError("Please choose On-Role Agent or Wahano Franchise.");
        }
        const requestedStatus = readString(body["status"]);
        const status = (requestedStatus || USER_STATUS.ACTIVE);
        if (!SETTABLE_STATUSES.includes(status)) {
            throw new ValidationError("Status must be active or inactive.");
        }
        if (!fields.state || !fields.city) {
            throw new ValidationError("Please select the agent's state and city.");
        }
        const couponFields = readCouponFields(body);
        // Check the code first so nothing is created when it is already taken
        if (await Coupon.exists({ code: couponFields.code })) {
            throw new ConflictError("This coupon code already exists. Please use a different one.");
        }
        const { user, agent } = await createAgentAccount(fields, role, status);
        let coupon;
        try {
            coupon = await Coupon.create({
                code: couponFields.code,
                agent: user._id,
                commissionAmount: couponFields.discountAmount,
                discountPaise: Math.round(couponFields.discountAmount * 100),
                status: couponFields.status,
            });
        }
        catch (error) {
            // No half-created agents: remove the agent again if the coupon could not be saved
            await Agent.deleteOne({ _id: agent._id });
            await User.deleteOne({ _id: user._id });
            throw error;
        }
        res.status(201).json({
            success: true,
            message: "Agent created successfully.",
            agent: formatAgent(user, agent, coupon),
        });
    }
    catch (error) {
        sendError(res, error, "Create agent (admin) error");
    }
};
// GET /api/admin/agents   (admin — every on-role + off-role agent, newest first)
export const getAgents = async (_req, res) => {
    try {
        const users = await User.find({
            role: { $in: AGENT_ROLES },
            registration: { $nin: ["pending", "rejected"] },
        }).sort({
            createdAt: -1,
        });
        const profiles = await Agent.find({
            user: { $in: users.map((user) => user._id) },
        });
        const profileByUser = new Map(profiles.map((profile) => [profile.user.toString(), profile]));
        // Newest coupon first, so an agent with several coupons shows the latest one
        const coupons = await Coupon.find({
            agent: { $in: users.map((user) => user._id) },
        }).sort({
            createdAt: -1,
        });
        const couponByUser = new Map();
        for (const coupon of coupons) {
            if (!coupon.agent)
                continue;
            const key = coupon.agent.toString();
            if (!couponByUser.has(key))
                couponByUser.set(key, coupon);
        }
        res.status(200).json({
            success: true,
            agents: users.map((user) => formatAgent(user, profileByUser.get(user._id.toString()), couponByUser.get(user._id.toString()))),
        });
    }
    catch (error) {
        console.error("Get agents error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// Finds an agent's User by id (agents only — never admins / drivers)
const findAgentUser = async (id) => {
    if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
        throw new ValidationError("Invalid agent id.");
    }
    const query = User.findOne({ _id: id, role: { $in: AGENT_ROLES } });
    query.select("+blockedAt");
    return query;
};
// GET /api/admin/agents/:id   (admin — one agent, used to pre-fill the edit form)
export const getAgentById = async (req, res) => {
    try {
        const user = await findAgentUser(req.params.id);
        if (!user) {
            res.status(404).json({
                success: false,
                message: "Agent not found.",
            });
            return;
        }
        const profile = await Agent.findOne({ user: user._id });
        const coupon = await Coupon.findOne({ agent: user._id }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            agent: formatAgent(user, profile, coupon),
        });
    }
    catch (error) {
        sendError(res, error, "Get agent error");
    }
};
// PUT /api/admin/agents/:id   (admin — "Edit agent" page; :id is the agent's User _id)
// body: same fields as the "Add agent" page. `password` is optional here: leave it out / blank
// to keep the current password. The agent's latest coupon is updated (or created if the agent
// has none yet).
export const updateAgentByAdmin = async (req, res) => {
    try {
        const user = await findAgentUser(req.params.id);
        if (!user) {
            res.status(404).json({
                success: false,
                message: "Agent not found.",
            });
            return;
        }
        const body = asRecord(req.body);
        if (user.registration === "pending" || user.registration === "rejected")
            throw new ValidationError("Review this application in Registration requests.");
        if (user.blockedAt)
            throw new ValidationError("Unblock the account before editing.");
        const fields = readAgentFields(body, false);
        if (await isRestricted(fields.phone))
            throw new ValidationError("This mobile number is blocked.");
        const role = readString(body["role"]);
        if (!AGENT_ROLES.includes(role)) {
            throw new ValidationError("Please choose On-Role Agent or Wahano Franchise.");
        }
        const status = (readString(body["status"]) || user.status);
        if (!SETTABLE_STATUSES.includes(status)) {
            throw new ValidationError("Status must be active or inactive.");
        }
        if (!fields.state || !fields.city) {
            throw new ValidationError("Please select the agent's state and city.");
        }
        const couponFields = readCouponFields(body);
        // Email / mobile number must not belong to another account
        const duplicateUser = await User.exists({
            _id: { $ne: user._id },
            $or: [{ email: fields.email }, { phone: fields.phone }],
        });
        if (duplicateUser)
            throw new ConflictError(DUPLICATE_MESSAGE);
        // The agent's latest coupon is the one shown in the table — that is the one that gets edited
        const existingCoupon = await Coupon.findOne({ agent: user._id }).sort({
            createdAt: -1,
        });
        const codeTaken = await Coupon.exists(existingCoupon
            ? { code: couponFields.code, _id: { $ne: existingCoupon._id } }
            : { code: couponFields.code });
        if (codeTaken) {
            throw new ConflictError("This coupon code already exists. Please use a different one.");
        }
        // ---- Save ----
        user.name = fields.name;
        user.email = fields.email;
        if (fields.password || status !== user.status || role !== user.role) {
            user.sessionsInvalidBefore = new Date();
            user.$inc("sessionVersion", 1);
        }
        user.phone = fields.phone;
        user.role = role;
        user.status = status;
        // Hashed by the pre-save hook in the User model; blank = keep the current password
        if (fields.password)
            user.password = fields.password;
        await user.save();
        let profile = await Agent.findOne({ user: user._id });
        if (profile) {
            profile.message = fields.message;
            profile.state = fields.state;
            profile.city = fields.city;
            await profile.save();
        }
        else {
            profile = await Agent.create({
                user: user._id,
                message: fields.message,
                state: fields.state,
                city: fields.city,
            });
        }
        let coupon;
        if (existingCoupon) {
            existingCoupon.code = couponFields.code;
            existingCoupon.commissionAmount = couponFields.discountAmount;
            existingCoupon.discountPaise = Math.round(couponFields.discountAmount * 100);
            existingCoupon.status = couponFields.status;
            coupon = await existingCoupon.save();
        }
        else {
            coupon = await Coupon.create({
                code: couponFields.code,
                agent: user._id,
                commissionAmount: couponFields.discountAmount,
                discountPaise: Math.round(couponFields.discountAmount * 100),
                status: couponFields.status,
            });
        }
        res.status(200).json({
            success: true,
            message: "Agent updated successfully.",
            agent: formatAgent(user, profile, coupon),
        });
    }
    catch (error) {
        sendError(res, error, "Update agent (admin) error");
    }
};
// PATCH /api/admin/agents/:id/status   (:id is the agent's User _id)
// body: { status: "active" | "inactive" }
export const updateAgentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id || !mongoose.isValidObjectId(id)) {
            res.status(400).json({
                success: false,
                message: "Invalid agent id.",
            });
            return;
        }
        const status = readString(asRecord(req.body)["status"]);
        if (!SETTABLE_STATUSES.includes(status)) {
            throw new ValidationError("Status must be active or inactive.");
        }
        // The role filter makes sure this endpoint can only change agents, never admins / drivers
        const user = await User.findOneAndUpdate({
            _id: id,
            role: { $in: AGENT_ROLES },
            blockedAt: null,
            registration: { $nin: ["pending", "rejected"] },
        }, status === "inactive"
            ? {
                $set: { status, sessionsInvalidBefore: new Date() },
                $inc: { sessionVersion: 1 },
            }
            : { status }, { returnDocument: "after", runValidators: true });
        if (!user) {
            res.status(404).json({
                success: false,
                message: "Agent not found.",
            });
            return;
        }
        const profile = await Agent.findOne({ user: user._id });
        const coupon = await Coupon.findOne({ agent: user._id }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            message: `Agent marked as ${status}.`,
            agent: formatAgent(user, profile, coupon),
        });
    }
    catch (error) {
        if (error instanceof ValidationError) {
            res.status(400).json({ success: false, message: error.message });
            return;
        }
        console.error("Update agent status error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
export const registrations = async (_req, res) => {
    const users = await User.find({
        registration: { $in: ["pending", "approved", "rejected"] },
    })
        .select("+registrationReason")
        .sort({ createdAt: -1 });
    const profiles = await Agent.find({
        user: { $in: users.map((u) => u._id) },
    }).lean();
    const map = new Map(profiles.map((p) => [String(p.user), p]));
    res.json({
        rows: users.map((u) => {
            const p = map.get(String(u._id));
            return {
                _id: u._id,
                name: u.name,
                email: u.email,
                phone: u.phone,
                city: p?.city,
                state: p?.state,
                message: p?.message,
                registration: u.registration,
                reason: u.registrationReason,
                createdAt: u.createdAt,
                reviewedAt: u.reviewedAt,
            };
        }),
    });
};
export const decideRegistration = async (req, res) => {
    const id = req.params["id"], body = asRecord(req.body), decision = body["decision"], reason = readString(body["reason"]);
    if (!mongoose.isObjectIdOrHexString(id) ||
        !["approved", "rejected"].includes(String(decision)) ||
        typeof decision !== "string" ||
        (decision === "rejected" && (!reason || reason.length > 500))) {
        res.status(400).json({
            message: "Choose a decision and provide a rejection reason (1–500 characters).",
        });
        return;
    }
    const filter = {
        _id: id,
        role: PUBLIC_SIGNUP_ROLE,
        registration: "pending",
        status: "inactive",
        blockedAt: null,
    };
    const pending = await User.findOne(filter);
    if (!pending) {
        res
            .status(409)
            .json({ message: "This registration has been reviewed or blocked." });
        return;
    }
    let created;
    try {
        if (decision === "approved") {
            if (await isRestricted(pending.phone))
                throw new ValidationError("This mobile number is blocked.");
            const fields = readCouponFields(body);
            created = await Coupon.create({
                agent: pending._id,
                code: fields.code,
                commissionAmount: fields.discountAmount,
                discountPaise: Math.round(fields.discountAmount * 100),
                status: "active",
            });
        }
        const account = await User.findOneAndUpdate(filter, {
            $set: {
                registration: decision,
                registrationReason: created ? "" : reason,
                reviewedAt: new Date(),
                status: created ? "active" : "inactive",
            },
        }, { returnDocument: "after" });
        if (!account)
            throw new ConflictError("Registration already reviewed or blocked.");
        res.locals.change = {
            subjectId: account._id,
            target: account.name,
            action: decision,
            before: { registration: "pending" },
            after: {
                registration: decision,
                code: created?.code,
                reason: created ? undefined : reason,
            },
        };
        await partnerNotice(account, "registration." + decision, String(id), "Franchise registration " + decision, created
            ? "Your account is active. Your referral code is " + created.code + "."
            : "Reason: " + reason);
        res.json({ success: true });
    }
    catch (e) {
        if (created)
            await Coupon.deleteOne({ _id: created._id });
        if (e.code === 11000) {
            res.status(409).json({ message: "Referral code already in use." });
            return;
        }
        sendError(res, e, "Review franchise registration");
    }
};
//# sourceMappingURL=agentController.js.map