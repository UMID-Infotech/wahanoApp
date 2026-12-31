//
// Admin API for agent referral coupons (admin panel -> Coupons).
import type { Role } from "@/shared/types/auth";

import { apiRequest } from "./api";

export type CouponStatus = "active" | "inactive";

export interface CouponAgent {
  _id: string;
  name: string;
  role: Extract<Role, "on_role_agent" | "off_role_agent">;
  status: string;
}

interface Settings {
  discountAmount: number;
  allServices: boolean;
  serviceIds: string[];
  expiresOn: string | null;
  maxUses: number | null;
  perCustomer: number | null;
}
export interface AdminCoupon extends Settings {
  expired: boolean;
  totalDiscount: number;
  partnerId: string | null;
  _id: string;
  code: string;
  status: CouponStatus;

  agent: CouponAgent | null; // null = admin coupon
  uses: number; // orders that used the coupon
  unresolved: number;
  totalEarned: number; // verified commission earned
  createdAt: string;
  updatedAt: string;
}

export type CouponOwner = "admin" | "agent";

export interface CreateCouponInput extends Settings {
  owner: CouponOwner; // "admin" coupons have no agent and earn nobody commission
  code: string;
  agentId?: string; // the agent's User _id (only when owner is "agent")

  status: CouponStatus;
}

// Admin "Edit coupon" form: same fields as adding a coupon.
export type UpdateCouponInput = CreateCouponInput;

interface CouponListResponse {
  success: boolean;
  coupons: AdminCoupon[];
}

interface CouponResponse {
  success: boolean;
  message?: string;
  coupon: AdminCoupon;
}

export const getCoupons = async (): Promise<AdminCoupon[]> => {
  const data = await apiRequest<CouponListResponse>("/api/admin/coupons");

  return data.coupons;
};

// Admin — one coupon (pre-fills the edit form). `_id` is the coupon's MongoDB id.
export const getCouponById = async (_id: string): Promise<AdminCoupon> => {
  const data = await apiRequest<CouponResponse>(
    `/api/admin/coupons/${encodeURIComponent(_id)}`,
  );

  return data.coupon;
};

export const createCoupon = async (
  input: CreateCouponInput,
): Promise<AdminCoupon> => {
  const data = await apiRequest<CouponResponse>("/api/admin/coupons", {
    method: "POST",
    body: input,
  });

  return data.coupon;
};

// Admin — edit a coupon (owner / agent, code, amount, status)
export const updateCoupon = async (
  _id: string,
  input: UpdateCouponInput,
): Promise<AdminCoupon> => {
  const data = await apiRequest<CouponResponse>(
    `/api/admin/coupons/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.coupon;
};

export const updateCouponStatus = async (
  _id: string,
  status: CouponStatus,
): Promise<AdminCoupon> => {
  const data = await apiRequest<CouponResponse>(
    `/api/admin/coupons/${_id}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );

  return data.coupon;
};
