// wahano-insurance/src/services/adminService.ts
import type { Role, UserStatus } from "@/types/auth";

import { apiRequest } from "./api";

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  admins: number;
  onRoleAgents: number;
  offRoleAgents: number;
  drivers: number;
  driverRegistrations: number; // drivers registered through "Get insured"
  couponRegistrations: number; // of those, how many used a coupon
  activeInsurance: number; // purchased plans that have not expired
  upcomingRenewals: number; // active plans with 30 days or fewer left
  totalRevenue: number; // total of every purchased plan, in rupees
}

export interface RecentUser {
  _id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
}

export interface AdminDashboardData {
  stats: DashboardStats;
  recentUsers: RecentUser[];
}

export const getAdminDashboard = async (): Promise<AdminDashboardData> => {
  const data = await apiRequest<AdminDashboardData & { success: boolean }>(
    "/api/admin/dashboard",
  );

  return { stats: data.stats, recentUsers: data.recentUsers };
};
