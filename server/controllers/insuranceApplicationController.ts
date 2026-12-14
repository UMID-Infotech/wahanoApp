// wahano-insurance/server/controllers/insuranceApplicationController.ts
//
// Public endpoints behind the "Get insured" page (/insurance/:slug/apply).
// Flow: 1 driver details (the fields of Lawyered's Register Subscriber API) -> 2 review + plan ->
// 3 checkout / payment. After the payment the driver is registered on Lawyered (lawyeredService.ts).
import { randomBytes } from "node:crypto";

import type { RequestHandler } from "express";
import mongoose from "mongoose";

import InsuranceApplication, {
  type InsuranceApplicationDocument,
  BUSINESS_TYPES,
  DRIVER_LIMITS,
  EMAIL_PATTERN,
  PHONE_PATTERN,
} from "../models/InsuranceApplication.js";
import { ROLES, USER_STATUS } from "../constants/roles.js";
import type { CouponDocument } from "../models/Coupon.js";
import InsurancePlan, {
  calculateGstAmount,
  roundMoney,
  type InsurancePlanDocument,
} from "../models/InsurancePlan.js";
import User, { type UserDocument } from "../models/User.js";
import { CouponError, findUsableCoupon, normalizeCouponCode } from "../services/couponService.js";
import {
  createCashfreeOrder,
  fetchCashfreeOrder,
  fetchCashfreePayments,
  isCashfreeConfigured,
} from "../services/cashfreeService.js";
import {
  PaymentError,
  captureRazorpayPayment,
  createRazorpayOrder,
  fetchRazorpayPayment,
  isRazorpayConfigured,
  isValidPaymentSignature,
  toPaise,
} from "../services/razorpayService.js";
import { syncApplicationToLawyered } from "../services/lawyeredService.js";
import { env } from "../config/env.js";

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};

const readString = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);

  return digits;
};

interface DriverFields {
  name: string; // "firstName lastName"
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  businessName: string;
  businessType: string;
}

// The 6 fields of Lawyered's Register Subscriber API:
// firstName, lastName, phone, email, businessName, businessType.
const readDriver = (value: unknown): DriverFields => {
  const body = asRecord(value);

  const firstName = readString(body["firstName"]);
  const lastName = readString(body["lastName"]);
  const email = readString(body["email"]).toLowerCase();
  const phone = normalizePhone(readString(body["phone"]));
  const businessName = readString(body["businessName"]);
  const businessType = readString(body["businessType"]).toLowerCase();

  if (!firstName || firstName.length > DRIVER_LIMITS.PART_NAME_MAX) {
    throw new ValidationError("Please enter your first name.");
  }

  if (!lastName || lastName.length > DRIVER_LIMITS.PART_NAME_MAX) {
    throw new ValidationError("Please enter your last name.");
  }

  if (!EMAIL_PATTERN.test(email) || email.length > DRIVER_LIMITS.EMAIL_MAX) {
    throw new ValidationError("Please enter a valid email address.");
  }

  if (!PHONE_PATTERN.test(phone)) {
    throw new ValidationError("Please enter a valid 10-digit mobile number.");
  }

  if (
    businessName.length < DRIVER_LIMITS.BUSINESS_NAME_MIN ||
    businessName.length > DRIVER_LIMITS.BUSINESS_NAME_MAX
  ) {
    throw new ValidationError("Please enter your business name.");
  }

  if (!(BUSINESS_TYPES as readonly string[]).includes(businessType)) {
    throw new ValidationError("Please choose a valid business type.");
  }

  return {
    name: `${firstName} ${lastName}`,
    firstName,
    lastName,
    email,
    phone,
    businessName,
    businessType,
  };
};

const ACCOUNT_EXISTS_MESSAGE =
  "An account with this email or mobile number already exists. Please log in, or use different details.";

const EMAIL_EXISTS_MESSAGE =
  "An account with this email already exists. Please log in, or use a different email address.";

const PHONE_EXISTS_MESSAGE =
  "An account with this mobile number already exists. Please log in, or use a different mobile number.";

// Finds the plan chosen in the dropdown. Only active plans can be bought.
const findActivePlan = async (planId: unknown): Promise<InsurancePlanDocument> => {
  const id = readString(planId);

  if (!id || !mongoose.isValidObjectId(id)) {
    throw new ValidationError("Please choose a Wahano Safar Suraksha plan.");
  }

  const plan = await InsurancePlan.findOne({ _id: id, status: "active" });

  if (!plan) throw new ValidationError("The selected plan is not available.");

  return plan;
};

// The coupon amount set by the admin is taken off the plan price (before GST). It can never
// push the payable amount below zero.
const calculateDiscount = (planPrice: number, couponAmount: number): number =>
  Math.round(Math.min(Math.max(couponAmount, 0), planPrice) * 100) / 100;

interface PriceBreakdown {
  subtotalAmount: number; // plan price (without GST)
  discountAmount: number; // coupon discount
  taxableAmount: number; // subtotal - discount (GST is charged on this)
  gstPercent: number;
  gstAmount: number;
  totalAmount: number; // taxable + GST = what the driver pays
}

// Plan price -> coupon discount -> GST on the discounted price -> total payable.
// Everything is worked out here from the database values; the browser only displays it.
const calculatePriceBreakdown = (plan: InsurancePlanDocument, couponAmount: number): PriceBreakdown => {
  const subtotalAmount = plan.price.amount;
  const discountAmount = couponAmount > 0 ? calculateDiscount(subtotalAmount, couponAmount) : 0;
  const taxableAmount = roundMoney(subtotalAmount - discountAmount);
  const gstPercent = plan.price.gstPercent ?? 0;
  const gstAmount = calculateGstAmount(taxableAmount, gstPercent);

  return {
    subtotalAmount,
    discountAmount,
    taxableAmount,
    gstPercent,
    gstAmount,
    totalAmount: roundMoney(taxableAmount + gstAmount),
  };
};

const makeApplicationNumber = (): string => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");

  return `WAH-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
};

const sendError = (res: Parameters<RequestHandler>[1], error: unknown, label: string): void => {
  if (error instanceof ValidationError || error instanceof CouponError) {
    res.status(400).json({ success: false, message: error.message });
    return;
  }

  if (error instanceof PaymentError) {
    res.status(502).json({ success: false, message: error.message });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      message: Object.values(error.errors)[0]?.message ?? "Invalid request data.",
    });
    return;
  }

  console.error(`${label}:`, error);

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

// POST /api/insurance-applications/validate-coupon   (the "Apply coupon" button)
// body: { code, planId }  ->  { coupon: { code, discountAmount, subtotalAmount, totalAmount } }
// The coupon is an agent referral code: its amount is taken off the plan price the driver
// pays, and the agent who owns the code earns a commission when the order is placed.
export const validateCoupon: RequestHandler = async (req, res) => {
  try {
    const body = asRecord(req.body);

    // Make sure the plan is real and active before saying the coupon is fine
    const plan = await findActivePlan(body["planId"]);

    const { coupon } = await findUsableCoupon(body["code"]);

    const price = calculatePriceBreakdown(plan, coupon.commissionAmount);

    res.status(200).json({
      success: true,
      message: "Coupon applied.",
      coupon: {
        code: coupon.code,
        discountAmount: price.discountAmount,
        subtotalAmount: price.subtotalAmount,
        gstPercent: price.gstPercent,
        gstAmount: price.gstAmount,
        totalAmount: price.totalAmount, // after the coupon, including GST
      },
    });
  } catch (error) {
    sendError(res, error, "Validate coupon error");
  }
};

// ---------------------------------------------------------------------------------------
// Order preparation (shared by every endpoint below)
// ---------------------------------------------------------------------------------------

interface PreparedOrder {
  driver: DriverFields;
  existingUser: UserDocument | null; // the driver's account if they already have one
  plan: InsurancePlanDocument;
  couponSnapshot: {
    code: string;
    couponId: CouponDocument["_id"];
    agent: CouponDocument["agent"];
    commissionAmount: number;
    discountAmount: number;
  } | null;
  subtotalAmount: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
}

// Validates the driver, the plan and the coupon and works out the amount to pay.
// The price and GST rate come from the database and the discount / commission from the coupon
// — nothing money-related is taken from the browser. Total = (price - discount) + GST.
const prepareOrder = async (body: Record<string, unknown>): Promise<PreparedOrder> => {
  const driver = readDriver(body["driver"]);
  const plan = await findActivePlan(body["planId"]);

  // A driver is also a user. Check for an existing account NOW (before any payment is taken).
  const matches = await User.find({ $or: [{ email: driver.email }, { phone: driver.phone }] });

  let existingUser: UserDocument | null = null;

  if (matches.length > 0) {
    const sameDriver = matches.find(
      (user) =>
        matches.length === 1 &&
        user.role === ROLES.DRIVER &&
        user.email === driver.email &&
        user.phone === driver.phone,
    );

    // Only a driver who already has an account with exactly these details can buy again
    if (!sameDriver) {
      const emailMatches = matches.some((user) => user.email === driver.email);
      const phoneMatches = matches.some((user) => user.phone === driver.phone);

      // Written to the server log so the matching account can be found and checked in the database
      console.warn(
        "Order blocked: an account with these details already exists.",
        matches.map((user) => ({
          _id: String(user._id),
          role: user.role,
          email: user.email,
          phone: user.phone ?? null,
          createdAt: (user as { createdAt?: Date }).createdAt ?? null,
        })),
      );

      // Tell the person which detail is the problem (only the email, only the mobile, or both)
      if (emailMatches && !phoneMatches) throw new ValidationError(EMAIL_EXISTS_MESSAGE);
      if (phoneMatches && !emailMatches) throw new ValidationError(PHONE_EXISTS_MESSAGE);

      throw new ValidationError(ACCOUNT_EXISTS_MESSAGE);
    }

    existingUser = sameDriver;
  }

  const couponCode = normalizeCouponCode(body["couponCode"]);

  let couponSnapshot: PreparedOrder["couponSnapshot"] = null;
  let couponAmount = 0;

  if (couponCode) {
    const { coupon, agent } = await findUsableCoupon(couponCode);

    // An agent cannot earn commission on their own registration (admin coupons have no agent)
    if (agent && (agent.email === driver.email || (agent.phone && agent.phone === driver.phone))) {
      throw new CouponError("You cannot use your own referral coupon.");
    }

    couponAmount = coupon.commissionAmount;

    couponSnapshot = {
      code: coupon.code,
      couponId: coupon._id,
      agent: coupon.agent,
      // Only agent coupons earn commission; an admin coupon is just a discount
      commissionAmount: agent ? coupon.commissionAmount : 0,
      discountAmount: calculateDiscount(plan.price.amount, coupon.commissionAmount),
    };
  }

  const price = calculatePriceBreakdown(plan, couponAmount);

  return {
    driver,
    existingUser,
    plan,
    couponSnapshot,
    subtotalAmount: price.subtotalAmount,
    gstPercent: price.gstPercent,
    gstAmount: price.gstAmount,
    totalAmount: price.totalAmount,
  };
};

const formatApplication = (application: InsuranceApplicationDocument) => ({
  applicationNumber: application.applicationNumber,
  planName: application.plan.name,
  couponCode: application.coupon?.code ?? null,
  subtotalAmount: application.subtotalAmount,
  discountAmount: application.coupon?.discountAmount ?? 0,
  gstPercent: application.gstPercent ?? 0,
  gstAmount: application.gstAmount ?? 0,
  totalAmount: application.totalAmount,
  paymentId: application.payment?.paymentId ?? null,
  status: application.status,
  createdAt: application.createdAt,
});

// The driver is also a user: reuse their account, or create one with role "driver" so they can
// log in. A paid order must never be lost, so a problem here is logged and the application is
// still saved (without the link) instead of failing after the money was taken.
const ensureDriverUser = async (order: PreparedOrder): Promise<UserDocument | null> => {
  if (order.existingUser) return order.existingUser;

  try {
    // The form no longer asks for a password (it is not a field of the Lawyered API), but the
    // account needs one. A long random one is set; nobody knows it, so the driver cannot log
    // in until an admin sets a password for them (Admin > Users > edit). It is hashed by the
    // pre-save hook in the User model.
    return await User.create({
      name: order.driver.name,
      email: order.driver.email,
      phone: order.driver.phone,
      password: randomBytes(24).toString("base64url"),
      role: ROLES.DRIVER,
      status: USER_STATUS.ACTIVE,
    });
  } catch (error) {
    // Someone created the same account a moment ago: use that one
    const found = await User.findOne({
      email: order.driver.email,
      phone: order.driver.phone,
      role: ROLES.DRIVER,
    });

    if (found) return found;

    console.error("Create driver user error:", error);

    return null;
  }
};

// Copies the driver to the Lawyered platform. Runs in the background AFTER the response has been
// sent, so a slow or failing Lawyered API can never break or delay a paid order. The result
// (synced / failed / skipped) is saved on the application, so a failure can be retried later
// with: npx tsx server/seed/retryLawyeredSync.ts
const queueLawyeredSync = (application: InsuranceApplicationDocument): void => {
  void syncApplicationToLawyered(application._id).catch((error: unknown) => {
    console.error(`Lawyered sync error (${application.applicationNumber}):`, error);
  });
};

const saveApplication = async (
  order: PreparedOrder,
  payment: { provider: "razorpay" | "cashfree"; orderId: string; paymentId: string } | null,
): Promise<InsuranceApplicationDocument> => {
  const user = await ensureDriverUser(order);

  return InsuranceApplication.create({
    applicationNumber: makeApplicationNumber(),
    user: user ? user._id : null,
    driver: order.driver,
    plan: {
      planId: order.plan._id,
      slug: order.plan.slug,
      name: order.plan.name.en,
      providerName: order.plan.provider.name,
      priceAmount: order.plan.price.amount,
      pricePeriod: order.plan.price.period,
    },
    coupon: order.couponSnapshot,
    subtotalAmount: order.subtotalAmount,
    gstPercent: order.gstPercent,
    gstAmount: order.gstAmount,
    totalAmount: order.totalAmount,
    payment: payment
      ? {
          provider: payment.provider,
          orderId: payment.orderId,
          paymentId: payment.paymentId,
          amount: order.totalAmount,
          paidAt: new Date(),
        }
      : null,
    // Paid (or free) orders are confirmed straight away
    status: "confirmed",
  });
};

// ---------------------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------------------

// POST /api/insurance-applications/payment-order   (step 1 of "Pay" — opens the gateway popup)
// body: { driver, planId, couponCode? }
// -> { paymentRequired: false }                                   when the total is ₹0
// -> { paymentRequired: true, payment: { gateway: "razorpay", keyId, orderId, amount, currency } }
// -> { paymentRequired: true, payment: { gateway: "cashfree", orderId, paymentSessionId, mode } }
// The gateway is chosen by PAYMENT_GATEWAY in .env (cashfree, otherwise razorpay).
export const createPaymentOrder: RequestHandler = async (req, res) => {
  try {
    const order = await prepareOrder(asRecord(req.body));

    if (order.totalAmount <= 0) {
      res.status(200).json({ success: true, paymentRequired: false });
      return;
    }

    const notes = {
      plan: order.plan.slug,
      phone: order.driver.phone,
      ...(order.couponSnapshot ? { coupon: order.couponSnapshot.code } : {}),
    };

    if (env.PAYMENT_GATEWAY === "cashfree") {
      if (!isCashfreeConfigured()) {
        throw new PaymentError(
          "Online payment is not available right now. Please try again later.",
        );
      }

      const cashfreeOrder = await createCashfreeOrder({
        orderId: makeApplicationNumber(),
        amountInRupees: order.totalAmount,
        customer: {
          name: order.driver.name,
          email: order.driver.email,
          phone: order.driver.phone,
        },
        note: `Plan: ${order.plan.slug}`,
      });

      res.status(200).json({
        success: true,
        paymentRequired: true,
        payment: {
          gateway: "cashfree",
          orderId: cashfreeOrder.order_id,
          paymentSessionId: cashfreeOrder.payment_session_id,
          mode: env.CASHFREE_MODE,
        },
      });
      return;
    }

    if (!isRazorpayConfigured()) {
      throw new PaymentError("Online payment is not available right now. Please try again later.");
    }

    const razorpayOrder = await createRazorpayOrder({
      amountInPaise: toPaise(order.totalAmount),
      receipt: makeApplicationNumber(),
      notes,
    });

    res.status(200).json({
      success: true,
      paymentRequired: true,
      payment: {
        gateway: "razorpay",
        keyId: env.RAZORPAY_KEY_ID,
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    });
  } catch (error) {
    sendError(res, error, "Create payment order error");
  }
};

const sendExisting = (
  res: Parameters<RequestHandler>[1],
  application: InsuranceApplicationDocument,
): void => {
  res.status(200).json({
    success: true,
    message: "Your payment was received.",
    application: formatApplication(application),
  });
};

// Saves the application for a verified payment. If a duplicate request got there first
// (unique index on the payment id), the application that already exists is returned.
const finishPayment = async (
  res: Parameters<RequestHandler>[1],
  order: PreparedOrder,
  payment: { provider: "razorpay" | "cashfree"; orderId: string; paymentId: string },
): Promise<void> => {
  let application: InsuranceApplicationDocument;

  try {
    application = await saveApplication(order, payment);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const saved = await InsuranceApplication.findOne({ "payment.paymentId": payment.paymentId });

      if (saved) {
        sendExisting(res, saved);
        return;
      }
    }

    throw error;
  }

  res.status(201).json({
    success: true,
    message: "Payment successful. Your application has been received.",
    application: formatApplication(application),
  });

  // Payment is verified and saved: register the driver on Lawyered too
  queueLawyeredSync(application);
};

// Cashfree: nothing the browser sends is trusted. We ask Cashfree itself whether the order
// is paid, for how much, and by whom, and only then save the application.
const verifyCashfree = async (
  body: Record<string, unknown>,
  res: Parameters<RequestHandler>[1],
): Promise<void> => {
  const orderId = readString(body["cashfreeOrderId"]);

  if (!orderId) throw new ValidationError("Payment details are missing.");

  // Same order submitted twice -> return the application that already exists
  const existing = await InsuranceApplication.findOne({ "payment.orderId": orderId });

  if (existing) {
    sendExisting(res, existing);
    return;
  }

  const order = await prepareOrder(body);

  const cashfreeOrder = await fetchCashfreeOrder(orderId);

  if (
    cashfreeOrder.order_status !== "PAID" ||
    toPaise(Number(cashfreeOrder.order_amount)) !== toPaise(order.totalAmount) ||
    (cashfreeOrder.customer_details?.customer_phone &&
      cashfreeOrder.customer_details.customer_phone !== order.driver.phone)
  ) {
    throw new ValidationError(
      cashfreeOrder.order_status === "PAID"
        ? "Payment amount did not match the order. Please contact support."
        : "Your payment was not completed. Please try again.",
    );
  }

  const payments = await fetchCashfreePayments(orderId);
  const successful = payments.find((payment) => payment.payment_status === "SUCCESS");

  if (!successful) {
    throw new ValidationError("Your payment was not completed. Please try again.");
  }

  const paymentId = String(successful.cf_payment_id);

  const samePayment = await InsuranceApplication.findOne({ "payment.paymentId": paymentId });

  if (samePayment) {
    sendExisting(res, samePayment);
    return;
  }

  await finishPayment(res, order, { provider: "cashfree", orderId, paymentId });
};

// POST /api/insurance-applications/verify-payment   (step 2 — after the popup reports success)
// Razorpay body: { driver, planId, couponCode?, razorpayOrderId, razorpayPaymentId, razorpaySignature }
// Cashfree body: { driver, planId, couponCode?, cashfreeOrderId }
// The payment is checked with the gateway (so the amount really is what we expect) and only
// then is the application saved.
export const verifyPaymentAndCreateApplication: RequestHandler = async (req, res) => {
  try {
    const body = asRecord(req.body);

    if (env.PAYMENT_GATEWAY === "cashfree") {
      await verifyCashfree(body, res);
      return;
    }

    const orderId = readString(body["razorpayOrderId"]);
    const paymentId = readString(body["razorpayPaymentId"]);
    const signature = readString(body["razorpaySignature"]);

    if (!orderId || !paymentId || !signature) {
      throw new ValidationError("Payment details are missing.");
    }

    // Same payment submitted twice -> return the application that already exists
    const existing = await InsuranceApplication.findOne({ "payment.paymentId": paymentId });

    if (existing) {
      sendExisting(res, existing);
      return;
    }

    if (!isValidPaymentSignature(orderId, paymentId, signature)) {
      throw new ValidationError("Payment verification failed. Please contact support.");
    }

    const order = await prepareOrder(body);
    const expectedPaise = toPaise(order.totalAmount);

    let payment = await fetchRazorpayPayment(paymentId);

    if (payment.order_id !== orderId || payment.amount !== expectedPaise) {
      throw new ValidationError("Payment amount did not match the order. Please contact support.");
    }

    if (payment.status === "authorized") {
      payment = await captureRazorpayPayment(paymentId, expectedPaise);
    }

    if (payment.status !== "captured") {
      throw new ValidationError("Your payment was not completed. Please try again.");
    }

    await finishPayment(res, order, { provider: "razorpay", orderId, paymentId });
  } catch (error) {
    sendError(res, error, "Verify payment error");
  }
};

// POST /api/insurance-applications
// Only for orders whose total is ₹0 after the coupon. Anything that costs money has to go
// through payment-order + verify-payment above.
export const createInsuranceApplication: RequestHandler = async (req, res) => {
  try {
    const order = await prepareOrder(asRecord(req.body));

    if (order.totalAmount > 0) {
      throw new ValidationError("Payment is required to place this order.");
    }

    const application = await saveApplication(order, null);

    res.status(201).json({
      success: true,
      message: "Your application has been received.",
      application: formatApplication(application),
    });

    // Free (₹0) order: nothing to pay, register the driver on Lawyered too
    queueLawyeredSync(application);
  } catch (error) {
    sendError(res, error, "Create insurance application error");
  }
};