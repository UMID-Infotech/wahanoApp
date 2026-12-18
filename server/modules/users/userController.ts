import { validPermissions } from "../reviews/access.js";
import { Profile } from "../operations/models.js";
import { isRestricted } from "../operations/accessPolicy.js";
//
// Admin "Users" tab: every user of every role (admin, on-role agent, off-role agent, driver).
//   GET    /api/admin/users        list all users (the page filters by role + name)
//   GET    /api/admin/users/:id    one user (pre-fills the edit page)
//   PUT    /api/admin/users/:id    edit a user, including a NEW PASSWORD (optional)
//   DELETE /api/admin/users/:id    delete a user
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import {
  ROLE_VALUES,
  ROLES,
  USER_STATUS,
  USER_STATUS_VALUES,
  type Role,
  type UserStatus,
} from "../../constants/roles.js";
import { AGENT_LIMITS, EMAIL_PATTERN, PHONE_PATTERN } from "../agents/Agent.js";

import User, { type UserDocument } from "./User.js";

export const createSubAdmin: RequestHandler = async (req, res) => {
  try {
    const b = asRecord(req.body),
      name = readString(b.name),
      email = readString(b.email).toLowerCase(),
      phone = normalizePhone(readString(b.phone)),
      password = readRaw(b.password),
      permissions = b.reviewPermissions ?? [];
    if (req.user?.role !== ROLES.ADMIN) {
      res.sendStatus(403);
      return;
    }
    if (
      b.role !== ROLES.SUB_ADMIN ||
      !validPermissions(permissions) ||
      !USER_STATUS_VALUES.includes(b.status as UserStatus)
    )
      throw new ValidationError("Invalid role, status or permissions.");
    if (
      name.length < AGENT_LIMITS.NAME_MIN ||
      name.length > AGENT_LIMITS.NAME_MAX ||
      !EMAIL_PATTERN.test(email) ||
      email.length > AGENT_LIMITS.EMAIL_MAX
    )
      throw new ValidationError("Enter a valid name and email.");
    if (
      readString(b.phone) &&
      (!PHONE_PATTERN.test(phone) || (await isRestricted(phone)))
    )
      throw new ValidationError("This mobile number is invalid or restricted.");
    if (password.trim().length < 8 || Buffer.byteLength(password) > 72)
      throw new ValidationError(
        "Use at least 8 characters and at most 72 bytes.",
      );
    const staff = await User.create({
      name,
      email,
      phone: phone || undefined,
      password,
      role: ROLES.SUB_ADMIN,
      status: b.status as UserStatus,
      reviewPermissions: permissions,
    });
    res.status(201).json({ success: true, user: formatUser(staff) });
  } catch (e) {
    sendError(res, e, "Create sub-admin");
  }
};
class ValidationError extends Error {}
class ConflictError extends Error {}

const DUPLICATE_MESSAGE =
  "An account with this email or mobile number already exists.";

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

// Passwords are kept exactly as typed (no trimming)
const readRaw = (value: unknown): string =>
  typeof value === "string" ? value : "";

// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);

  return digits;
};

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: number }).code === 11000;

const formatUser = (user: UserDocument) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone ?? "",
  role: user.role,
  reviewPermissions:
    user.role === ROLES.SUB_ADMIN ? (user.reviewPermissions ?? []) : undefined,
  status: user.status,
  blockedAt: user.blockedAt,
  blockReason: user.blockReason,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Turns any error into the right JSON response
const sendError = (
  res: Parameters<RequestHandler>[1],
  error: unknown,
  label: string,
): void => {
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
      message:
        Object.values(error.errors)[0]?.message ?? "Invalid request data.",
    });
    return;
  }

  console.error(`${label}:`, error);

  res.status(500).json({ success: false, message: "Internal server error." });
};

const findUser = async (id: unknown): Promise<UserDocument | null> => {
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    throw new ValidationError("Invalid user id.");
  }

  const query = User.findById(id);
  query.select("+blockedAt +blockReason");
  return query;
};

// True when `user` is the only active admin left (so they must not be removed / demoted)
const isLastActiveAdmin = async (user: UserDocument): Promise<boolean> => {
  if (user.role !== ROLES.ADMIN) return false;

  const otherAdmins = await User.countDocuments({
    _id: { $ne: user._id },
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE,
  });

  return otherAdmins === 0;
};

// GET /api/admin/users   (newest first)
export const getUsers: RequestHandler = async (_req, res) => {
  try {
    const users = await User.find()
      .select("+blockedAt +blockReason")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, users: users.map(formatUser) });
  } catch (error) {
    sendError(res, error, "Get users error");
  }
};

// GET /api/admin/users/:id
export const getUserById: RequestHandler = async (req, res) => {
  try {
    const user = await findUser(req.params.id);

    if (!user) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    res.status(200).json({ success: true, user: formatUser(user) });
  } catch (error) {
    sendError(res, error, "Get user error");
  }
};

// PUT /api/admin/users/:id
// body: { name, email, phone?, role, status, password? }
// `password` is optional: leave it out / blank to keep the current password. When it is sent,
// it is hashed by the pre-save hook in the User model.
export const updateUserByAdmin: RequestHandler = async (req, res) => {
  try {
    const user = await findUser(req.params.id);

    if (!user) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    const body = asRecord(req.body);

    const name = readString(body["name"]);
    const email = readString(body["email"]).toLowerCase();
    const rawPhone = readString(body["phone"]);
    const phone = rawPhone ? normalizePhone(rawPhone) : "";
    const password = readRaw(body["password"]);
    const role = readString(body["role"]) as Role;
    if (user.registration === "pending" || user.registration === "rejected")
      throw new ValidationError(
        "Use Registration requests to review this applicant.",
      );
    if (
      role !== user.role &&
      [user.role, role].some(
        (r) => r === ROLES.ON_ROLE_AGENT || r === ROLES.OFF_ROLE_AGENT,
      )
    )
      throw new ValidationError("Use partner management for partner roles.");
    const status = (readString(body["status"]) || user.status) as UserStatus;

    if (
      name.length < AGENT_LIMITS.NAME_MIN ||
      name.length > AGENT_LIMITS.NAME_MAX
    ) {
      throw new ValidationError("Please enter the full name.");
    }

    if (!EMAIL_PATTERN.test(email) || email.length > AGENT_LIMITS.EMAIL_MAX) {
      throw new ValidationError("Please enter a valid email address.");
    }

    // The number is optional, but when it is filled in it must be valid.
    // An existing number that was already saved is left alone if it is not changed.
    if (phone && phone !== user.phone && !PHONE_PATTERN.test(phone)) {
      throw new ValidationError("Please enter a valid 10-digit mobile number.");
    }

    if (!ROLE_VALUES.includes(role)) {
      throw new ValidationError("Please choose a valid role.");
    }

    if (!USER_STATUS_VALUES.includes(status)) {
      throw new ValidationError("Please choose a valid status.");
    }

    if (
      password.length > 0 &&
      (password.length < AGENT_LIMITS.PASSWORD_MIN ||
        password.length > AGENT_LIMITS.PASSWORD_MAX)
    ) {
      throw new ValidationError(
        `Password must be between ${AGENT_LIMITS.PASSWORD_MIN} and ${AGENT_LIMITS.PASSWORD_MAX} characters.`,
      );
    }

    // The admin must not lock themselves (or the last admin) out
    const isSelf = req.user?._id.toString() === user._id.toString();
    const losesAdminAccess =
      role !== ROLES.ADMIN || status !== USER_STATUS.ACTIVE;

    if (isSelf && (role !== user.role || status !== user.status)) {
      throw new ValidationError("You cannot change your own role or status.");
    }

    if (losesAdminAccess && (await isLastActiveAdmin(user))) {
      throw new ValidationError("At least one active admin must remain.");
    }

    // Email / mobile number must not belong to another account
    const duplicate = await User.exists({
      _id: { $ne: user._id },
      $or: phone ? [{ email }, { phone }] : [{ email }],
    });

    if (duplicate) throw new ConflictError(DUPLICATE_MESSAGE);

    if (user.blockedAt)
      throw new ValidationError("Unblock the account before editing.");
    if (phone && (await isRestricted(phone)))
      throw new ValidationError("This mobile number is blocked.");
    const syncDriver =
      role === ROLES.DRIVER && (status !== user.status || role !== user.role);
    const permissions =
      role === ROLES.SUB_ADMIN
        ? (body["reviewPermissions"] ?? user.reviewPermissions ?? [])
        : [];
    if (!validPermissions(permissions))
      throw new ValidationError(
        "Check Review permissions and their required sections.",
      );
    const changed =
      JSON.stringify(permissions) !==
      JSON.stringify(user.reviewPermissions ?? []);
    user.reviewPermissions = role === ROLES.SUB_ADMIN ? permissions : undefined;
    if (changed || password || status !== user.status || role !== user.role) {
      user.sessionsInvalidBefore = new Date();
      user.$inc("sessionVersion", 1);
    }
    user.name = name;
    user.email = email;
    user.role = role;
    user.status = status;

    if (phone) {
      user.phone = phone;
    } else {
      user.set("phone", undefined); // no number: removed (the unique index is sparse)
    }

    // Blank = keep the current password
    if (password) user.password = password;

    await user.save();
    if (syncDriver)
      await Profile.updateOne(
        { driver: user._id },
        { active: status === USER_STATUS.ACTIVE },
      );

    res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: formatUser(user),
    });
  } catch (error) {
    sendError(res, error, "Update user (admin) error");
  }
};

// DELETE /api/admin/users/:id
// Removes the user (and an agent's profile). Records that other pages report on — sold plans,
// withdrawals, coupon usage — are kept; an agent's coupons are switched to inactive so nobody
// can use them any more.
export const deleteUserByAdmin: RequestHandler = async (req, res) => {
  try {
    const user = await findUser(req.params.id);

    if (!user) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    if (req.user?._id.toString() === user._id.toString()) {
      throw new ValidationError("You cannot delete your own account.");
    }

    if (await isLastActiveAdmin(user)) {
      throw new ValidationError("At least one active admin must remain.");
    }

    if (
      user.role === ROLES.ON_ROLE_AGENT ||
      user.role === ROLES.OFF_ROLE_AGENT
    ) {
      throw new ValidationError("Partner accounts can only be deactivated.");
    }

    await User.deleteOne({ _id: user._id });

    res
      .status(200)
      .json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    sendError(res, error, "Delete user (admin) error");
  }
};
