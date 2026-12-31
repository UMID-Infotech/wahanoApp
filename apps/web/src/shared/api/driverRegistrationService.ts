//
// Admin API for drivers registered through "Buy Plan" and for coupon usage.
import type { DriverDocumentInfo } from "./driverDocumentService";
import type { Role } from "@/shared/types/auth";

import { apiRequest } from "./api";

export interface DriverRegistration {
  document: DriverDocumentInfo | null;
  _id: string;
  applicationNumber: string;
  name: string;
  email: string;
  phone: string;
  licenseNumber: string;
  planName: string;
  salesSource: "direct" | "agent" | "franchise" | "unassigned";
  couponCode: string | null; // null when no coupon was used
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled";
  createdAt: string;
}

export interface DriverRegistrationsData {
  registrations: DriverRegistration[];
  stats: { total: number; withCoupon: number };
}

export interface CouponUsageDriver {
  discountAmount: number;
  couponId: string;
  code: string;
  owner: string;
  role?: string;
  partner?: string;
  service: string;
  price: number;
  gst: number;
  commission: number | null;
  payment: string;
  applicationNumber: string;
  name: string;
  phone: string;
  planName: string;
  totalAmount: number;
  createdAt: string;
}

export interface CouponUsageRow {
  _id: string;
  code: string;
  status: "active" | "inactive";
  couponAmount: number;
  agent: { _id: string; name: string; role: Role } | null;
  registrations: number;
  totalDiscount: number;
  unresolved: number;
  totalCommission: number;
  drivers: CouponUsageDriver[];
}

export interface CouponUsageData {
  coupons: CouponUsageRow[];
  stats: {
    totalCoupons: number;
    couponsUsed: number;
    totalRegistrations: number;
  };
}

export const getDriverRegistrations =
  async (): Promise<DriverRegistrationsData> => {
    const data = await apiRequest<
      DriverRegistrationsData & { success: boolean }
    >("/api/admin/driver-registrations");

    return { registrations: data.registrations, stats: data.stats };
  };

export const getCouponUsage = async (): Promise<CouponUsageData> => {
  const data = await apiRequest<CouponUsageData & { success: boolean }>(
    "/api/admin/coupon-usage",
  );

  return { coupons: data.coupons, stats: data.stats };
};
