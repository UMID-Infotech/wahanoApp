// wahano-insurance/src/services/withdrawalService.ts
//
// Admin API for the withdrawal requests agents make (admin panel -> Withdraw Requests).
import type { Role } from "@/types/auth";

import { apiRequest } from "./api";

export type AdminWithdrawalStatus = "pending" | "paid" | "rejected";

export interface WithdrawalAccount {
  type: "bank" | "upi";
  holderName: string;
  bankName: string;
  accountNumber: string; // the full number — the admin needs it to pay
  ifsc: string;
  upiId: string;
}

export interface AdminWithdrawal {
  _id: string;
  amount: number;
  status: AdminWithdrawalStatus;
  transactionId: string; // entered by the admin when marking the request as paid ("" until then)
  requestedAt: string;
  processedAt: string | null;
  agent: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: Role;
  } | null;
  sale: {
    applicationNumber: string;
    driverName: string;
    planName: string;
  } | null;
  account: WithdrawalAccount | null; // copy of the agent's active account at request time
}

export interface WithdrawalsData {
  summary: { pendingCount: number; pendingAmount: number; paidAmount: number };
  withdrawals: AdminWithdrawal[];
}

export const getWithdrawals = async (): Promise<WithdrawalsData> => {
  const data = await apiRequest<WithdrawalsData & { success: boolean }>(
    "/api/admin/withdrawals",
  );

  return { summary: data.summary, withdrawals: data.withdrawals };
};

// Same rule as server/models/Withdrawal.ts
export const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/]{2,99}$/;

// After paying the agent, the admin marks the request as paid with the payment's transaction ID
export const markWithdrawalPaid = async (
  withdrawalId: string,
  transactionId: string,
): Promise<void> => {
  await apiRequest(`/api/admin/withdrawals/${withdrawalId}/status`, {
    method: "PATCH",
    body: { status: "paid", transactionId },
  });
};
