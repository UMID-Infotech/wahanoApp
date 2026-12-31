//
// API for the logged-in on-role / off-role agent: sales made with their referral code,
// the commission earned for each, and withdrawal requests.
import { apiRequest } from "../../../shared/api/api";

export type WithdrawalStatus = "pending" | "approved" | "paid" | "rejected";

export interface AgentSale {
  applicationId: string;
  applicationNumber: string;
  driverName: string;
  planName: string;
  soldAt: string;
  month: string; // "2026-10"
  withdrawable?: boolean;
  saleNumberInMonth: number; // 1 = first sale of that month
  commission: number | null; // rupees earned for this sale
  // transactionId = the payment reference the admin entered when paying ("" until paid)
  withdrawal: {
    status: WithdrawalStatus;
    reason?: string;
    paidAt?: string;
    requestedAt: string;
    transactionId: string;
  } | null;
}

export interface AgentEarningsSummary {
  unresolved: number;
  totalEarned: number; // all time, rupees
  totalSales: number;
  thisMonthEarned: number;
  thisMonthSales: number;
  monthlyTarget?: number | null;
}

export interface AgentEarnings {
  summary: AgentEarningsSummary;
  sales: AgentSale[]; // newest first
}

// ---- Referral code (the coupon the admin created for this agent) ----

export interface AgentReferralCode {
  services: string;
  discountAmount: number;
  code: string;
  status: "active" | "inactive";
}

export const getMyReferralCodes = async (): Promise<AgentReferralCode[]> => {
  const data = await apiRequest<{
    success: boolean;
    referralCodes: AgentReferralCode[];
  }>("/api/agent/referral-codes");

  return data.referralCodes;
};

export const getMyEarnings = async (): Promise<AgentEarnings> => {
  const data = await apiRequest<AgentEarnings & { success: boolean }>(
    "/api/agent/earnings",
  );

  return { summary: data.summary, sales: data.sales };
};

// Asks the admin to pay out the commission of one sale
export const requestWithdrawal = async (
  applicationId: string,
): Promise<void> => {
  await apiRequest("/api/agent/withdrawals", {
    method: "POST",
    body: { applicationId },
  });
};

// ---- Sold plans (bought with the agent's referral code) ----

export interface SoldPlan {
  couponCode?: string;
  discountAmount?: number;
  applicationId: string;
  applicationNumber: string;
  purchasedAt: string; // date of purchase
  driverName: string;
  planName: string;
  expiryDate: string; // when the plan ends
  daysLeft: number;
  isActive: boolean; // false once the plan has expired
}

export const getMySoldPlans = async (): Promise<SoldPlan[]> => {
  const data = await apiRequest<{ success: boolean; soldPlans: SoldPlan[] }>(
    "/api/agent/sold-plans",
  );

  return data.soldPlans;
};

// ---- Payment accounts (bank / UPI) ----

export type AccountType = "bank" | "upi";

export interface AgentAccount {
  _id: string;
  type: AccountType;
  holderName: string;
  bankName: string;
  accountNumberMasked: string; // "••••1234" — the full number is only shown to the admin
  ifsc: string;
  upiId: string;
  isActive: boolean;
  createdAt: string;
}

export interface AddAccountInput {
  type: AccountType;
  holderName: string;
  bankName?: string; // bank only
  accountNumber?: string; // bank only
  ifsc?: string; // bank only
  upiId?: string; // upi only
}

export const getMyAccounts = async (): Promise<AgentAccount[]> => {
  const data = await apiRequest<{ success: boolean; accounts: AgentAccount[] }>(
    "/api/agent/accounts",
  );

  return data.accounts;
};

export const addAccount = async (input: AddAccountInput): Promise<void> => {
  await apiRequest("/api/agent/accounts", { method: "POST", body: input });
};

// Makes this account the only active one (the one used for withdrawals)
export const setActiveAccount = async (accountId: string): Promise<void> => {
  await apiRequest(`/api/agent/accounts/${accountId}/active`, {
    method: "PATCH",
  });
};

export const deleteAccount = async (accountId: string): Promise<void> => {
  await apiRequest(`/api/agent/accounts/${accountId}`, { method: "DELETE" });
};

export const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
