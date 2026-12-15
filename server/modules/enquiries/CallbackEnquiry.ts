//
// Leads from the "Need help? We'll call you" form in the Contact section of /wahano-safar-suraksha.
// Stored in the "callbackenquiries" collection.
//
//   name, phone        what the visitor typed in the form
//   status             "new" until somebody calls; afterwards the status of the LAST follow-up
//   followUps[]        history of call attempts, oldest first. Each entry keeps the call status,
//                      the remark (what was discussed) and WHO called (user id + name + role,
//                      copied from the logged-in user when the follow-up is saved).
//   lastFollowUpAt     time of the newest follow-up (null while the lead is still "new")
//
// Admins see the whole followUps history. Agents (on-role / off-role) only ever receive the
// newest entry — that is enforced in enquiryController.ts, not here.

import mongoose, {
  type HydratedDocument,
  type Model,
  type Types,
} from "mongoose";

import { ROLE_VALUES, type Role } from "../../constants/roles.js";

export const FOLLOW_UP_STATUSES = [
  "connected",
  "not_connected",
  "busy",
  "switched_off",
  "wrong_number",
  "call_back_later",
  "not_interested",
] as const;

export type FollowUpStatus = (typeof FOLLOW_UP_STATUSES)[number];

// "new" = nobody has tried to call yet
export const ENQUIRY_STATUSES = ["new", ...FOLLOW_UP_STATUSES] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface IFollowUp {
  status: FollowUpStatus;
  remark: string;
  calledBy: Types.ObjectId; // ref -> User (admin / on-role agent / off-role agent)
  calledByName: string; // copied when the follow-up is saved, so it survives renames / deletes
  calledByRole: Role;
  createdAt: Date;
}

export interface ICallbackEnquiry {
  assignedFranchise?: Types.ObjectId | null;
  comment?: string;
  name: string;
  phone: string;
  status: EnquiryStatus;
  followUps: IFollowUp[];
  lastFollowUpAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CallbackEnquiryModel = Model<ICallbackEnquiry>;

export type CallbackEnquiryDocument = HydratedDocument<ICallbackEnquiry>;

export const ENQUIRY_LIMITS = Object.freeze({
  NAME_MIN: 2,
  NAME_MAX: 100,
  REMARK_MAX: 1000,
});

// 10-digit Indian mobile number (starts with 6-9)
export const ENQUIRY_PHONE_PATTERN = /^[6-9]\d{9}$/;

const followUpSchema = new mongoose.Schema<IFollowUp>(
  {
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
  { _id: true },
);

const callbackEnquirySchema = new mongoose.Schema<
  ICallbackEnquiry,
  CallbackEnquiryModel
>(
  {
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
    comment: { type: String, maxlength: ENQUIRY_LIMITS.REMARK_MAX },
    followUps: { type: [followUpSchema], default: [] },

    lastFollowUpAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "callbackenquiries",
  },
);

callbackEnquirySchema.set("toJSON", {
  transform: (_doc, ret) => {
    const { __v: _version, ...safeEnquiry } = ret;
    return safeEnquiry;
  },
});

const CallbackEnquiry = mongoose.model<ICallbackEnquiry, CallbackEnquiryModel>(
  "CallbackEnquiry",
  callbackEnquirySchema,
);

export default CallbackEnquiry;
