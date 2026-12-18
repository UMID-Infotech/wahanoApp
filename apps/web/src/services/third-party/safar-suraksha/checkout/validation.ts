//
// Validation of step 1 of "Buy Plan". The fields are exactly the ones Lawyered's Register
// Subscriber API takes: firstName, lastName, phone, email, businessName, businessType.
// Keep the rules in sync with readDriver() in server/modules/safar-suraksha/safarSurakshaApplicationController.ts
// (the server checks everything again).
import type { DriverDetails } from "@/services/third-party/safar-suraksha/api/safarSurakshaApplicationService";

export const LIMITS = {
  partNameMax: 50, // first name / last name, each
  businessNameMin: 2,
  businessNameMax: 100,
  emailMax: 254,
};

// The "businessType" values Lawyered is known to accept. Keep in sync with BUSINESS_TYPES in
// server/modules/safar-suraksha/SafarSurakshaApplication.ts. To offer another type: add its value here AND there,
// and a label in COPY.fields.businessType.options (copy.ts).
export const BUSINESS_TYPES = ["individual"] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;

export type DriverForm = DriverDetails;

export type DriverField = keyof DriverForm;

export type DriverErrors = Partial<Record<DriverField, true>>;

export const EMPTY_DRIVER: DriverForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  businessName: "",
  businessType: BUSINESS_TYPES[0],
};

// Same order as the fields appear on the form (used to focus the first wrong field)
export const FIELD_ORDER: DriverField[] = [
  "firstName",
  "lastName",
  "phone",
  "email",
  "businessName",
  "businessType",
];

// "Rahul" + "Sharma" -> "Rahul Sharma" (shown in the review / checkout summaries)
export const fullName = (
  driver: Pick<DriverForm, "firstName" | "lastName">,
): string => `${driver.firstName.trim()} ${driver.lastName.trim()}`.trim();

export const validateDriver = (driver: DriverForm): DriverErrors => {
  const errors: DriverErrors = {};

  const firstName = driver.firstName.trim();
  if (!firstName || firstName.length > LIMITS.partNameMax)
    errors.firstName = true;

  const lastName = driver.lastName.trim();
  if (!lastName || lastName.length > LIMITS.partNameMax) errors.lastName = true;

  if (!PHONE_PATTERN.test(driver.phone)) errors.phone = true;

  const email = driver.email.trim();
  if (!EMAIL_PATTERN.test(email) || email.length > LIMITS.emailMax)
    errors.email = true;

  const businessName = driver.businessName.trim();
  if (
    businessName.length < LIMITS.businessNameMin ||
    businessName.length > LIMITS.businessNameMax
  ) {
    errors.businessName = true;
  }

  if (!(BUSINESS_TYPES as readonly string[]).includes(driver.businessType)) {
    errors.businessType = true;
  }

  return errors;
};

// Trimmed / normalised copy that is sent to the server
export const cleanDriver = (driver: DriverForm): DriverDetails => ({
  firstName: driver.firstName.trim(),
  lastName: driver.lastName.trim(),
  phone: driver.phone,
  email: driver.email.trim(),
  businessName: driver.businessName.trim(),
  businessType: driver.businessType,
});
