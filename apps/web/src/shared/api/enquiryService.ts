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

// Keep in sync with FOLLOW_UP_STATUSES in server/modules/enquiries/CallbackEnquiry.ts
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

export interface Franchise {
  _id: string;
  name: string;
  location: string;
  available: boolean;
}
export interface Enquiry {
  _id: string;
  name: string;
  phone: string;
  status: EnquiryStatus;
  assignedFranchise: string | null;
  comment: string;
  lastUpdatedByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface FollowUpInput {
  status: FollowUpStatus;
  remark: string;
  updatedAt: string;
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
  franchises: Franchise[];
}

interface EnquiryResponse {
  success: boolean;
  message?: string;
  enquiry: Enquiry;
}

// Public — the Contact form on /wahano-safar-suraksha
export const submitEnquiry = async (
  input: SubmitEnquiryInput,
): Promise<void> => {
  await apiRequest<{ success: boolean }>("/api/enquiries", {
    method: "POST",
    body: input,
  });
};

const path = (admin: boolean) =>
  admin ? "/api/admin/enquiries" : "/api/agent/enquiries";
export const listEnquiries = (admin: boolean) =>
  apiRequest<EnquiryListResponse>(path(admin));
export const updateEnquiry = (
  admin: boolean,
  id: string,
  body: FollowUpInput,
) =>
  apiRequest<EnquiryResponse>(
    path(admin) + "/" + encodeURIComponent(id) + "/follow-ups",
    { method: "POST", body },
  );
export const assignEnquiries = (ids: string[], franchiseId: string | null) =>
  apiRequest<{ changed: number }>("/api/admin/enquiries/assignment", {
    method: "PATCH",
    body: { ids, franchiseId },
  });
export const getAdminEnquiries = async () =>
  (await listEnquiries(true)).enquiries;
