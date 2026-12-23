// apps/mobile/src/constants/loginConstants.ts

// Phone number rules (India)
export const PHONE_COUNTRY_CODE = "+91";
export const PHONE_LENGTH = 10;
export const PHONE_PATTERN = /^[6-9]\d{9}$/;

// Accept pasted Indian numbers with a country code or national trunk prefix.
// Keep excess digits invalid instead of silently submitting a different number.
export function nationalNumber(input: string) {
  const compact = input.replace(/[\s()-]/g, "");
  if (/^\+91\d{10}$/.test(compact)) return compact.slice(3);
  if (/^91\d{10}$/.test(compact)) return compact.slice(2);
  if (/^0\d{10}$/.test(compact)) return compact.slice(1);
  return compact;
}

// The backend has no OTP contract yet (handover: "OTP is pending").
// While false, "Get OTP" only checks the number and shows a notice.
// It never pretends that a code was sent.
export const OTP_LOGIN_AVAILABLE = false;

// Links. An empty value means "no destination confirmed yet".
// Privacy policy: public website page /privacy-policy (WEB_BASE_URL + path).
export const PRIVACY_POLICY_PATH = "/privacy-policy";
// TODO: set once the backend owner confirms a public Terms page.
export const TERMS_URL = "";
// TODO: set once the support contact (phone, email or page) is confirmed.
export const SUPPORT_URL = "";

// Texts. Kept here so they can move to the translation files later.
export const LOGIN_BADGE = "DRIVER APP";
export const LOGIN_TITLE = "Sign In / Sign Up";
export const LOGIN_SUBTITLE = "Every ride builds your reputation.";
export const LOGIN_PHONE_LABEL = "Mobile number";
export const LOGIN_PHONE_PLACEHOLDER = "Enter mobile number";
export const LOGIN_PHONE_HELPER = "A verification code will be sent by SMS.";
export const LOGIN_BUTTON_LABEL = "Get OTP";
export const LOGIN_TERMS_PREFIX = "By continuing, you agree to our";
export const LOGIN_TERMS_LABEL = "Terms & Conditions";
export const LOGIN_PRIVACY_LABEL = "Privacy Policy";
export const LOGIN_HELP_PROMPT = "Need help getting started?";
export const LOGIN_SUPPORT_LABEL = "Contact support";
export const LOGIN_PHONE_ERROR = "Enter a valid 10-digit mobile number.";
export const LOGIN_OTP_UNAVAILABLE =
  "OTP sign-in is not available yet. Please try again later.";
export const LINK_UNAVAILABLE_TITLE = "Not available yet";
export const LINK_UNAVAILABLE_MESSAGE =
  "This page is not available in the app yet.";
export const LINK_OPEN_ERROR = "Unable to open this link. Please try again.";