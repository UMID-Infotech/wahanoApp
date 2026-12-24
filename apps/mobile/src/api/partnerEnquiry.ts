import { apiRequest } from "./apiClient";
import type { SessionUser } from "../types/Driver";

export function initialEnquiry(user: SessionUser | null) {
  const digits = user?.phone?.replace(/\D/g, "") ?? "";
  return {
    name: user?.name ?? "",
    phone: /^91[6-9]\d{9}$/.test(digits) ? digits.slice(2) : digits,
    email: user?.email ?? "",
    message: "",
  };
}
export type PartnerEnquiry = ReturnType<typeof initialEnquiry>;

export function enquiryError(input: PartnerEnquiry) {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();
  if (name.length < 2 || name.length > 100)
    return "Enter your full name (2–100 characters).";
  if (!/^[6-9]\d{9}$/.test(input.phone))
    return "Enter a valid 10-digit Indian mobile number.";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Enter a valid email address.";
  if (message.length < 5 || message.length > 1000)
    return "Enter a message of 5–1,000 characters.";
  return "";
}

export async function submitPartnerEnquiry(input: PartnerEnquiry) {
  const result = await apiRequest<{ success: boolean }>(
    "/api/agents/enquiries",
    {
      method: "POST",
      body: {
        name: input.name.trim(),
        phone: input.phone,
        email: input.email.trim(),
        message: input.message.trim(),
      },
    },
  );
  if (!result?.success) throw new Error("Enquiry not confirmed");
}
