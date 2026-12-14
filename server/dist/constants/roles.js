// wahano-insurance/server/constants/roles.ts
//
// Single source of truth for role + status enums on the backend.
// The frontend mirrors the ROLES values in src/types/auth.ts — keep them in sync.
export const ROLES = Object.freeze({
    ADMIN: "admin",
    ON_ROLE_AGENT: "on_role_agent",
    OFF_ROLE_AGENT: "off_role_agent",
    DRIVER: "driver",
});
export const ROLE_VALUES = Object.values(ROLES);
export const USER_STATUS = Object.freeze({
    ACTIVE: "active",
    INACTIVE: "inactive",
    SUSPENDED: "suspended",
    PENDING: "pending", // e.g. driver / agent waiting for admin approval
});
export const USER_STATUS_VALUES = Object.values(USER_STATUS);
// Matches the vehicle categories used on the public site (src/data/vehicles.json)
export const VEHICLE_TYPES = Object.freeze({
    HATCHBACK: "hatchback",
    SEDAN: "sedan",
    SUV: "suv",
    TEMPO: "tempo",
});
export const VEHICLE_TYPE_VALUES = Object.values(VEHICLE_TYPES);
//# sourceMappingURL=roles.js.map