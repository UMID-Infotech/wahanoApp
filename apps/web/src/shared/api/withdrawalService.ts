//
// Admin API for the withdrawal requests agents make (admin panel -> Withdraw Requests).
import type { Role } from "@/shared/types/auth";

import { apiRequest } from "./api";

export type AdminWithdrawalStatus =
  | "pending"
  | "approved"
  | "paid"
  | "rejected";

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
  attempt: number;
  reason?: string;
  remarks?: string;
  approvedAt?: string;
  paidAt?: string;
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
  summary: {
    approvedAmount: number;
    pendingCount: number;
    pendingAmount: number;
    paidAmount: number;
  };
  withdrawals: AdminWithdrawal[];
}

export const getWithdrawals = async (): Promise<WithdrawalsData> => {
  const data = await apiRequest<WithdrawalsData & { success: boolean }>(
    "/api/admin/withdrawals",
  );

  return { summary: data.summary, withdrawals: data.withdrawals };
};

// Same rule as server/modules/withdrawals/Withdrawal.ts
export const TRANSACTION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/]{2,99}$/;

export async function decideWithdrawal(
  item: AdminWithdrawal,
  status: "approved" | "rejected" | "paid",
  value: string,
  remarks: string,
  paidAt: string,
) {
  return apiRequest("/api/admin/withdrawals/" + item._id + "/status", {
    method: "PATCH",
    body: {
      status,
      attempt: item.attempt,
      ...(status === "rejected"
        ? { reason: value }
        : status === "paid"
          ? {
              transactionId: value,
              remarks,
              paidAt: paidAt
                ? new Date(paidAt + "+05:30").toISOString()
                : undefined,
            }
          : {}),
    },
  });
}
