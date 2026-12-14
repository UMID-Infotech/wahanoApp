// wahano-insurance/src/services/couponService.ts
//
// Admin API for agent referral coupons (admin panel -> Coupons).
import type { Role } from "@/types/auth";

import { apiRequest } from "./api";

export type CouponStatus = "active" | "inactive";

export interface CouponAgent {
  _id: string;
  name: string;
  role: Extract<Role, "on_role_agent" | "off_role_agent">;
  status: string;
}

export interface AdminCoupon {
  _id: string;
  code: string;
  status: CouponStatus;
  commissionAmount: number; // rupees the agent earns each time the coupon is used
  agent: CouponAgent | null; // null = admin coupon
  uses: number; // orders that used the coupon
  totalEarned: number; // uses x commission, cancelled orders excluded
  createdAt: string;
  updatedAt: string;
}

export type CouponOwner = "admin" | "agent";

export interface CreateCouponInput {
  owner: CouponOwner; // "admin" coupons have no agent and earn nobody commission
  code: string;
  agentId?: string; // the agent's User _id (only when owner is "agent")
  commissionAmount: number;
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
