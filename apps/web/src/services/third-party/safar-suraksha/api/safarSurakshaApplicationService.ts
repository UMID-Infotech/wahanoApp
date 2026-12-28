//
// API calls behind the "Buy Plan" page (/safar-suraksha/:slug/apply).
// Flow: driver details -> review + plan -> checkout / payment.
import { apiRequest } from "@/shared/api/api";

// Step 1 — sent with the order. These are exactly the fields of Lawyered's Register Subscriber API
// (the plan id is added from the chosen plan). The driver is registered there after the payment.
export interface DriverDetails {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: string; // one of BUSINESS_TYPES in checkout/validation.ts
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
  activationReceipt?: string;
  walletDiscountPaise?: number;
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
  channel?: "mobile";
  freeKey?: string;
  useWallet?: boolean;
  walletVersion?: string;
  checkout?: string | undefined;
  driver: DriverDetails;
  planId: string; // the plan's MongoDB _id
  couponCode?: string | undefined;
}

// "Apply coupon" button — the server checks that the code exists, is active and belongs to an active agent
export const validateCoupon = async (
  code: string,
  planId: string,
  phone?: string,
  mobile = false,
): Promise<CouponResult> => {
  const data = await apiRequest<CouponResult & { success: boolean }>(
    "/api/safar-suraksha/applications/validate-coupon",
    {
      method: "POST",
      body: { code, planId, phone, ...(mobile ? { channel: "mobile" } : {}) },
    },
  );

  return { coupon: data.coupon };
};

// Details the payment popup needs (the order is created on our server).
export interface RazorpayPaymentDetails {
  gateway: "razorpay";
  keyId: string; // public Razorpay key id
  orderId: string;
  amount: number; // paise
  currency: string;
}

export interface PaymentOrder {
  reportToken?: string | undefined;
  checkout?: string | undefined;
  paymentRequired: boolean;
  payment?: RazorpayPaymentDetails;
}

export type VerifyPaymentInput = CreateApplicationInput & {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

// Step 1 of paying: the server works out the amount and creates the gateway order
export const createPaymentOrder = async (
  input: CreateApplicationInput,
): Promise<PaymentOrder> => {
  const data = await apiRequest<PaymentOrder & { success: boolean }>(
    "/api/safar-suraksha/applications/payment-order",
    { method: "POST", body: input },
  );

  return {
    reportToken: data.reportToken,
    checkout: data.checkout,
    paymentRequired: data.paymentRequired,
    ...(data.payment ? { payment: data.payment } : {}),
  };
};

// Step 2 of paying: the server checks the payment with the gateway, then saves the application
export const verifyPayment = async (
  input: VerifyPaymentInput,
): Promise<PlacedApplication> => {
  const data = await apiRequest<{
    success: boolean;
    application: PlacedApplication;
  }>("/api/safar-suraksha/applications/verify-payment", {
    method: "POST",
    body: input,
  });

  return data.application;
};

// Only used when the total is ₹0 after the coupon (nothing to pay)
export const createSafarSurakshaApplication = async (
  input: CreateApplicationInput,
): Promise<PlacedApplication> => {
  const data = await apiRequest<{
    success: boolean;
    application: PlacedApplication;
  }>("/api/safar-suraksha/applications", {
    method: "POST",
    body: input,
  });

  return data.application;
};

export type WalletQuote = {
  version: string;
  spent: number;
  discount: number;
  credit: number;
  gst: number;
  total: number;
};
export const previewWallet = (body: CreateApplicationInput) =>
  apiRequest<WalletQuote>("/api/safar-suraksha/applications/wallet-quote", {
    method: "POST",
    body,
  });
export const cancelWallet = (checkout: string) =>
  apiRequest("/api/safar-suraksha/applications/cancel-wallet", {
    method: "POST",
    body: { checkout },
  });
