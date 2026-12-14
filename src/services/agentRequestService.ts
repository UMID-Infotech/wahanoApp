// wahano-insurance/src/services/agentRequestService.ts
import { apiRequest } from "./api";

export type FollowUpStatus = "pending" | "connected" | "not_connected";

export interface AgentRequestEnquiry {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  followUpStatus: FollowUpStatus;
  followUpMessage: string;
  followUpUpdatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmitAgentRequestInput {
  name: string;
  email: string;
  phone: string;
  message: string;
  // Hidden anti-spam field. Real visitors never fill it, so it is always "".
  website: string;
}

export interface UpdateFollowUpInput {
  status: Exclude<FollowUpStatus, "pending">;
  message: string;
}

interface AgentRequestListResponse {
  success: boolean;
  enquiries: AgentRequestEnquiry[];
}

interface AgentRequestResponse {
  success: boolean;
  message?: string;
  enquiry: AgentRequestEnquiry;
}

// Public — used by the form on /insurance/become-agent
export const submitAgentRequest = async (input: SubmitAgentRequestInput): Promise<void> => {
  await apiRequest<{ success: boolean }>("/api/agent-requests", {
    method: "POST",
    body: input,
  });
};

// Admin — used by the admin "Agent Request Enquiries" page
export const getAgentRequests = async (): Promise<AgentRequestEnquiry[]> => {
  const data = await apiRequest<AgentRequestListResponse>("/api/admin/agent-requests");

  return data.enquiries;
};

// `_id` is the MongoDB document id
export const updateAgentRequestFollowUp = async (
  _id: string,
  input: UpdateFollowUpInput,
): Promise<AgentRequestEnquiry> => {
  const data = await apiRequest<AgentRequestResponse>(
    `/api/admin/agent-requests/${_id}/follow-up`,
    {
      method: "PATCH",
      body: input,
    },
  );

  return data.enquiry;
};