// apps/mobile/src/constants/authConstants.ts

// Website path that opens the driver login page.
// Full link = WEB_BASE_URL (see config/environment.ts) + this path.
export const DRIVER_LOGIN_PATH = "/wahano/driver/login";

// Only users with this role are treated as signed in inside the driver app.
export const DRIVER_ROLE = "driver";

// How long to wait for the session check (in milliseconds) before showing "Login".
export const SESSION_CHECK_TIMEOUT_MS = 8000;

export const LOGIN_BUTTON_LABEL = "Login";