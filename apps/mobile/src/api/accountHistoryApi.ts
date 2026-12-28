import { apiRequest } from "./apiClient";

export type PaymentRecord = {
  id: string;
  service: string;
  plan: string;
  status: string;
  at: string;
  amountPaise: number | null;
  orderId?: string;
  paymentId?: string;
  confirmedAt?: string | null;
};
export type PurchaseRecord = PaymentRecord & {
  paymentStatus: string;
  startsAt?: string | null;
  endsAt?: string | null;
  providerStatus?: string;
  reference?: string;
  renewal?: { slug: string; plan: string };
};
export type PurchaseHistory = {
  purchases: PurchaseRecord[];
  payments: PaymentRecord[];
};
export type WalletData = {
  account: {
    id: string;
    earned: number;
    redeemed: number;
    available: number;
    locked: number;
    expired: number;
    reserved: number;
    value: number;
    next: string | null;
  };
  rules: {
    coinPaise: number;
    spendPaise: number;
    coins: number;
    unlockMonths: number;
    expiryMonths: number;
    minCoins: number;
    maxPercent: number;
    autoRedeem: boolean;
  };
  batches: {
    id: string;
    issued: number;
    remaining: number;
    unlockAt: string;
    expiresAt?: string;
    status: string;
    service?: string;
    purchase?: string;
  }[];
  entries: {
    id: string;
    at: string;
    kind: "credit" | "redeem";
    coins: number;
    value: number;
    service?: string;
    purchase?: string;
    status: string;
    unlockAt?: string;
  }[];
};
export const fetchPurchaseHistory = () =>
  apiRequest<PurchaseHistory>("/api/driver/purchase-history");
export const fetchWallet = () => apiRequest<WalletData>("/api/driver/wallet");
