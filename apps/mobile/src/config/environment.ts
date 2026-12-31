// apps/mobile/src/config/environment.ts

const removeTrailingSlash = (value: string): string => value.replace(/\/+$/, "");

// Backend origin WITHOUT "/api" and WITHOUT a trailing slash.
// A real phone cannot use "localhost" (it means the phone itself).
// Put your PC's address in apps/mobile/.env.local, e.g. http://192.168.1.25:5000
export const API_BASE_URL: string = removeTrailingSlash(
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:5000",
);

// Website origin WITHOUT a trailing slash. Used for the driver login link.
export const WEB_BASE_URL: string = removeTrailingSlash(
  process.env.EXPO_PUBLIC_WEB_BASE_URL ?? "http://localhost:5173",
);

// Public provider sign-in endpoint. Never append WAHANO session data.
export const SAFAR_LOGIN_URL = "https://dashboard.lots247.in/login/wahano";
