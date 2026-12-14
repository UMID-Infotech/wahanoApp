// wahano-insurance/src/services/agentService.ts
import type { Role, UserStatus } from "@/types/auth";

import { apiRequest } from "./api";

export type AgentRole = Extract<Role, "on_role_agent" | "off_role_agent">;

export type AgentStatus = Extract<UserStatus, "active" | "inactive">;

export interface AgentCoupon {
  code: string;
  discountAmount: number;
  status: "active" | "inactive";
}

// One row in the admin "Agents" table (User fields + message from the Agent document)
export interface AdminAgent {
  _id: string; // the agent's User _id
  name: string;
  email: string;
  phone: string;
  role: AgentRole;
  status: UserStatus;
  message: string;
  state: string; // "" for agents who signed up on the public form
  city: string;
  coupon: AgentCoupon | null; // the agent's latest coupon
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterAgentInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  message: string;
  // Hidden anti-spam field. Real visitors never fill it, so it is always "".
  website: string;
}

// Admin "Add agent" form
export interface CreateAgentInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  message: string;
  role: AgentRole;
  status: AgentStatus;
  state: string;
  city: string;
  // Coupon created together with the agent (saved in the same coupons collection)
  couponCode: string;
  discountAmount: number;
  couponStatus: AgentCoupon["status"];
}

// Admin "Edit agent" form: same fields as "Add agent", but the password is optional
// (leave it out to keep the agent's current password).
export interface UpdateAgentInput extends Omit<CreateAgentInput, "password"> {
  password?: string;
}

interface AgentListResponse {
  success: boolean;
  agents: AdminAgent[];
}

interface AgentResponse {
  success: boolean;
  message?: string;
  agent: AdminAgent;
}

// Public — used by the form on /insurance/become-agent (creates an inactive agent)
export const registerAgent = async (
  input: RegisterAgentInput,
): Promise<void> => {
  await apiRequest<{ success: boolean }>("/api/agents/register", {
    method: "POST",
    body: input,
  });
};

// Admin — all agents (on-role + off-role)
export const getAgents = async (): Promise<AdminAgent[]> => {
  const data = await apiRequest<AgentListResponse>("/api/admin/agents");

  return data.agents;
};

// Admin — add an agent with a chosen role and status
export const createAgent = async (
  input: CreateAgentInput,
): Promise<AdminAgent> => {
  const data = await apiRequest<AgentResponse>("/api/admin/agents", {
    method: "POST",
    body: input,
  });

  return data.agent;
};

// Admin — one agent (pre-fills the edit form). `_id` is the agent's User id.
export const getAgentById = async (_id: string): Promise<AdminAgent> => {
  const data = await apiRequest<AgentResponse>(
    `/api/admin/agents/${encodeURIComponent(_id)}`,
  );

  return data.agent;
};

// Admin — edit an agent (and their coupon). `_id` is the agent's User id.
export const updateAgent = async (
  _id: string,
  input: UpdateAgentInput,
): Promise<AdminAgent> => {
  const data = await apiRequest<AgentResponse>(
    `/api/admin/agents/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.agent;
};

// Admin — activate / deactivate. `_id` is the agent's User id.
export const updateAgentStatus = async (
  _id: string,
  status: AgentStatus,
): Promise<AdminAgent> => {
  const data = await apiRequest<AgentResponse>(
    `/api/admin/agents/${_id}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );

  return data.agent;
};
