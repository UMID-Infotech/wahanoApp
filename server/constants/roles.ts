// wahano-insurance/server/constants/roles.ts
//
// Single source of truth for role + status enums on the backend.
// The frontend mirrors the ROLES values in src/types/auth.ts — keep them in sync.

export const ROLES = Object.freeze({
  ADMIN: "admin",
  ON_ROLE_AGENT: "on_role_agent",
  OFF_ROLE_AGENT: "off_role_agent",
  DRIVER: "driver",
} as const);

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_VALUES: Role[] = Object.values(ROLES);

export const USER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
  SUSPENDED: "suspended",
  PENDING: "pending", // e.g. driver / agent waiting for admin approval
} as const);

export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export const USER_STATUS_VALUES: UserStatus[] = Object.values(USER_STATUS);

// Matches the vehicle categories used on the public site (src/data/vehicles.json)
export const VEHICLE_TYPES = Object.freeze({
  HATCHBACK: "hatchback",
  SEDAN: "sedan",
  SUV: "suv",
  TEMPO: "tempo",
} as const);

export type VehicleType = (typeof VEHICLE_TYPES)[keyof typeof VEHICLE_TYPES];

export const VEHICLE_TYPE_VALUES: VehicleType[] = Object.values(VEHICLE_TYPES);
