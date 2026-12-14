// wahano-insurance/src/services/enquiryService.ts
//
// Contact-form enquiries ("Need help? We'll call you" on /insurance) and their follow-ups.
import type { Role } from "@/types/auth";

import { apiRequest } from "./api";

export type FollowUpStatus =
  | "connected"
  | "not_connected"
  | "busy"
  | "switched_off"
  | "wrong_number"
  | "call_back_later"
  | "not_interested";

// "new" = nobody has tried to call the lead yet
export type EnquiryStatus = "new" | FollowUpStatus;

// Keep in sync with FOLLOW_UP_STATUSES in server/models/CallbackEnquiry.ts
export const FOLLOW_UP_STATUS_OPTIONS: Array<{
  value: FollowUpStatus;
  label: string;
}> = [
  { value: "connected", label: "Connected" },
  { value: "not_connected", label: "Not connected" },
  { value: "busy", label: "Busy" },
  { value: "switched_off", label: "Switched off" },
  { value: "call_back_later", label: "Call back later" },
  { value: "wrong_number", label: "Wrong number" },
  { value: "not_interested", label: "Not interested" },
];

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New",
  connected: "Connected",
  not_connected: "Not connected",
  busy: "Busy",
  switched_off: "Switched off",
  call_back_later: "Call back later",
  wrong_number: "Wrong number",
  not_interested: "Not interested",
};

export const REMARK_MAX = 1000;

// One call attempt. `calledBy*` is saved automatically from the logged-in user.
export interface EnquiryFollowUp {
  _id: string;
  status: FollowUpStatus;
  remark: string;
  calledBy: string;
  calledByName: string;
  calledByRole: Role;
  createdAt: string;
}

export interface Enquiry {
  _id: string;
  name: string;
  phone: string;
  status: EnquiryStatus;
  lastFollowUp: EnquiryFollowUp | null; // newest call attempt — the only one agents receive
  followUps?: EnquiryFollowUp[]; // full history, newest first — admin only
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpInput {
  status: FollowUpStatus;
  remark: string;
}

export interface SubmitEnquiryInput {
  name: string;
  phone: string;
  // Hidden anti-spam field. Real visitors never fill it, so it is always "".
  website: string;
}

interface EnquiryListResponse {
  success: boolean;
  enquiries: Enquiry[];
}

interface EnquiryResponse {
  success: boolean;
  message?: string;
  enquiry: Enquiry;
}

// Public — the Contact form on /insurance
export const submitEnquiry = async (
  input: SubmitEnquiryInput,
): Promise<void> => {
  await apiRequest<{ success: boolean }>("/api/enquiries", {
    method: "POST",
    body: input,
  });
};

// Admin — every enquiry with the full follow-up history
export const getAdminEnquiries = async (): Promise<Enquiry[]> => {
  const data = await apiRequest<EnquiryListResponse>("/api/admin/enquiries");

  return data.enquiries;
};

// Admin — add a follow-up (the admin's name + role are saved as "called by")
export const addAdminFollowUp = async (
  _id: string,
  input: FollowUpInput,
): Promise<Enquiry> => {
  const data = await apiRequest<EnquiryResponse>(
    `/api/admin/enquiries/${encodeURIComponent(_id)}/follow-ups`,
    { method: "POST", body: input },
  );

  return data.enquiry;
};

// Agents (on-role + off-role) — every enquiry with ONLY the latest follow-up
export const getAgentEnquiries = async (): Promise<Enquiry[]> => {
  const data = await apiRequest<EnquiryListResponse>("/api/agent/enquiries");

  return data.enquiries;
};

// Agents — add a follow-up (the agent's name + role are saved as "called by")
export const addAgentFollowUp = async (
  _id: string,
  input: FollowUpInput,
): Promise<Enquiry> => {
  const data = await apiRequest<EnquiryResponse>(
    `/api/agent/enquiries/${encodeURIComponent(_id)}/follow-ups`,
    { method: "POST", body: input },
  );

  return data.enquiry;
};
