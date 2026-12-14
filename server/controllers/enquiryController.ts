// wahano-insurance/server/controllers/enquiryController.ts
//
// Contact-form leads ("Need help? We'll call you" on /insurance) and their follow-ups.
//
//   POST /api/enquiries                           public  — the form on /insurance
//   GET  /api/admin/enquiries                     admin   — every lead + the FULL follow-up history
//   POST /api/admin/enquiries/:id/follow-ups      admin   — add a follow-up
//   GET  /api/agent/enquiries                     agents  — every lead + ONLY the latest follow-up
//   POST /api/agent/enquiries/:id/follow-ups      agents  — add a follow-up
//
// The list and follow-up handlers are shared by the admin and agent routes. What a caller may
// see is decided here from req.user.role, never from anything the browser sends.
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import { ROLES } from "../constants/roles.js";
import CallbackEnquiry, {
  ENQUIRY_LIMITS,
  ENQUIRY_PHONE_PATTERN,
  FOLLOW_UP_STATUSES,
  type CallbackEnquiryDocument,
  type FollowUpStatus,
  type IFollowUp,
} from "../models/CallbackEnquiry.js";

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);

  return digits;
};

// Same phone number sent again within this time is treated as a double click, not a new lead
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const SUCCESS_MESSAGE = "Thank you! Our team will call you shortly.";

const formatFollowUp = (followUp: IFollowUp & { _id?: unknown }) => ({
  _id: followUp._id,
  status: followUp.status,
  remark: followUp.remark,
  calledBy: followUp.calledBy,
  calledByName: followUp.calledByName,
  calledByRole: followUp.calledByRole,
  createdAt: followUp.createdAt,
});

// Shape sent to the panels.
//   includeHistory = true  (admin)  -> `followUps` holds every call attempt, newest first
//   includeHistory = false (agents) -> only `lastFollowUp` is sent, never the older entries
const formatEnquiry = (
  enquiry: CallbackEnquiryDocument,
  includeHistory: boolean,
) => {
  const newest = enquiry.followUps[enquiry.followUps.length - 1];

  return {
    _id: enquiry._id,
    name: enquiry.name,
    phone: enquiry.phone,
    status: enquiry.status,
    lastFollowUp: newest ? formatFollowUp(newest) : null,
    ...(includeHistory
      ? {
          followUps: [...enquiry.followUps]
            .reverse()
            .map((item) => formatFollowUp(item)),
        }
      : {}),
    createdAt: enquiry.createdAt,
    updatedAt: enquiry.updatedAt,
  };
};

const sendError = (
  res: Parameters<RequestHandler>[1],
  error: unknown,
  label: string,
): void => {
  if (error instanceof ValidationError) {
    res.status(400).json({ success: false, message: error.message });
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

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

// POST /api/enquiries   (public — Contact section on /insurance)
// body: { name, phone, website }   — `website` is a hidden anti-spam field, always "" for real visitors
export const createEnquiry: RequestHandler = async (req, res) => {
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

    if (
      name.length < ENQUIRY_LIMITS.NAME_MIN ||
      name.length > ENQUIRY_LIMITS.NAME_MAX
    ) {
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
      await CallbackEnquiry.create({ name, phone });
    }

    res.status(201).json({ success: true, message: SUCCESS_MESSAGE });
  } catch (error) {
    sendError(res, error, "Create enquiry error");
  }
};

// GET /api/admin/enquiries  and  GET /api/agent/enquiries   (newest first)
export const getEnquiries: RequestHandler = async (req, res) => {
  try {
    const isAdmin = req.user?.role === ROLES.ADMIN;

    // Agents never need the older call attempts, so they are not even loaded from the database
    const enquiries = isAdmin
      ? await CallbackEnquiry.find().sort({ createdAt: -1 })
      : await CallbackEnquiry.find()
          .select({ followUps: { $slice: -1 } })
          .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      enquiries: enquiries.map((enquiry) => formatEnquiry(enquiry, isAdmin)),
    });
  } catch (error) {
    sendError(res, error, "Get enquiries error");
  }
};

// POST /api/admin/enquiries/:id/follow-ups  and  POST /api/agent/enquiries/:id/follow-ups
// body: { status, remark }
//   - status  one of FOLLOW_UP_STATUSES
//   - remark  what was discussed (required when the status is "connected")
// Who called (user id, name and role) is taken from the logged-in user — not from the request body.
export const addFollowUp: RequestHandler = async (req, res) => {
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

    const status = readString(body["status"]) as FollowUpStatus;

    if (!FOLLOW_UP_STATUSES.includes(status)) {
      throw new ValidationError("Please choose a valid call status.");
    }

    const remark = readString(body["remark"]);

    if (remark.length > ENQUIRY_LIMITS.REMARK_MAX) {
      throw new ValidationError(
        `Remark must be ${ENQUIRY_LIMITS.REMARK_MAX} characters or less.`,
      );
    }

    if (status === "connected" && !remark) {
      throw new ValidationError(
        "Please write a remark about the conversation.",
      );
    }

    const calledAt = new Date();

    // One atomic update: two people saving at the same time can never overwrite each other's entry
    const enquiry = await CallbackEnquiry.findByIdAndUpdate(
      id,
      {
        $push: {
          followUps: {
            status,
            remark,
            calledBy: user._id,
            calledByName: user.name,
            calledByRole: user.role,
            createdAt: calledAt,
          },
        },
        $set: { status, lastFollowUpAt: calledAt },
      },
      { new: true, runValidators: true },
    );

    if (!enquiry) {
      res.status(404).json({ success: false, message: "Enquiry not found." });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Follow-up saved.",
      enquiry: formatEnquiry(enquiry, user.role === ROLES.ADMIN),
    });
  } catch (error) {
    sendError(res, error, "Add follow-up error");
  }
};
