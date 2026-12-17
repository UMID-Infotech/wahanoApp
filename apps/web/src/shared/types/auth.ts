//
// Mirrors server/constants/roles.js — keep both in sync.

export const ROLES = {
  ADMIN: "admin",
  SUB_ADMIN: "sub_admin",
  ON_ROLE_AGENT: "on_role_agent",
  OFF_ROLE_AGENT: "off_role_agent",
  DRIVER: "driver",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const USER_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
  PENDING: "pending",
} as const;

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  sub_admin: "Sub-Admin",
  on_role_agent: "On-Role Agent",
  off_role_agent: "Wahano Franchise",
  driver: "Driver",
};

// Where each role lands after login (and when it opens a page it can't access).
export const ROLE_HOME = {
  admin: "/admin/dashboard",
  sub_admin: "/review-desk",
  on_role_agent: "/on-role-agent/dashboard",
  off_role_agent: "/off-role-agent/dashboard",
  driver: "/driver/dashboard",
} as const satisfies Record<Role, string>;

export interface AuthUser {
  reviewPermissions?: string[];
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  lastLogin: string | null;
}
