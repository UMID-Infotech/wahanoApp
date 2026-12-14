// wahano-insurance/src/services/insuranceApplicationService.ts
//
// API calls behind the "Get insured" page (/insurance/:slug/apply).
// Flow: driver details -> review + plan -> checkout / payment.
import { apiRequest } from "./api";

// Step 1 — sent with the order. These are exactly the fields of Lawyered's Register Subscriber API
// (the plan id is added from the chosen plan). The driver is registered there after the payment.
export interface DriverDetails {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: string; // one of BUSINESS_TYPES in get-insured/validation.ts
}

// Agent referral coupon. Its amount is taken off the plan price, and the agent who owns
// the code earns a commission when the order is placed.
export interface AppliedCoupon {
  code: string;
  discountAmount: number; // rupees taken off the plan price
  subtotalAmount: number; // plan price (without GST) before the coupon
  gstPercent: number; // GST rate
  gstAmount: number; // GST charged on (plan price - coupon)
  totalAmount: number; // (plan price - coupon) + GST = total payable
}

export interface CouponResult {
  coupon: AppliedCoupon;
}

export interface PlacedApplication {
  applicationNumber: string;
  planName: string;
  couponCode: string | null;
  subtotalAmount: number;
  discountAmount: number;
  gstPercent?: number;
  gstAmount?: number;
  totalAmount: number;
  paymentId: string | null; // gateway payment id (null for free orders)
  status: string;
  createdAt: string;
}

export interface CreateApplicationInput {
  driver: DriverDetails;
  planId: string; // the plan's MongoDB _id
  couponCode?: string;
}

// "Apply coupon" button — the server checks that the code exists, is active and belongs to an active agent
export const validateCoupon = async (code: string, planId: string): Promise<CouponResult> => {
  const data = await apiRequest<CouponResult & { success: boolean }>(
    "/api/insurance-applications/validate-coupon",
    {
      method: "POST",
      body: { code, planId },
    },
  );

  return { coupon: data.coupon };
};

// Details the payment popup needs (the order is created on our server).
// The server picks the gateway from PAYMENT_GATEWAY in its .env.
export interface RazorpayPaymentDetails {
  gateway: "razorpay";
  keyId: string; // public Razorpay key id
  orderId: string;
  amount: number; // paise
  currency: string;
}

export interface CashfreePaymentDetails {
  gateway: "cashfree";
  orderId: string;
  paymentSessionId: string;
  mode: "sandbox" | "production";
}

export type PaymentDetails = RazorpayPaymentDetails | CashfreePaymentDetails;

export interface PaymentOrder {
  paymentRequired: boolean;
  payment?: PaymentDetails;
}

export type VerifyPaymentInput = CreateApplicationInput &
  (
    | { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }
    | { cashfreeOrderId: string }
  );

// Step 1 of paying: the server works out the amount and creates the gateway order
export const createPaymentOrder = async (input: CreateApplicationInput): Promise<PaymentOrder> => {
  const data = await apiRequest<PaymentOrder & { success: boolean }>(
    "/api/insurance-applications/payment-order",
    { method: "POST", body: input },
  );

  return {
    paymentRequired: data.paymentRequired,
    ...(data.payment ? { payment: data.payment } : {}),
  };
};

// Step 2 of paying: the server checks the payment with the gateway, then saves the application
export const verifyPayment = async (input: VerifyPaymentInput): Promise<PlacedApplication> => {
  const data = await apiRequest<{ success: boolean; application: PlacedApplication }>(
    "/api/insurance-applications/verify-payment",
    { method: "POST", body: input },
  );

  return data.application;
};

// Only used when the total is ₹0 after the coupon (nothing to pay)
export const createInsuranceApplication = async (
  input: CreateApplicationInput,
): Promise<PlacedApplication> => {
  const data = await apiRequest<{ success: boolean; application: PlacedApplication }>(
    "/api/insurance-applications",
    {
      method: "POST",
      body: input,
    },
  );

  return data.application;
};