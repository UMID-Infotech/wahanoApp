import { acceptServiceTerms } from "../finance/models.js";
import jwt from "jsonwebtoken";
import { coverage } from "../../integrations/lawyered/planMapping.js";
import {
  dispatch,
  openOrder,
  matchesPayment,
} from "../finance/paymentController.js";
import {
  resolveLawyeredPlanId,
  isLawyeredConfigured,
} from "../../integrations/lawyered/lawyeredService.js";
import { safarOnly } from "./planContent.js";
import { alertAdmin, purchase, safar } from "../notifications/business.js";
import { reserve, releaseCoupon } from "../coupons/redemptions.js";
import { discount } from "../coupons/couponService.js";
import {
  Checkout,
  WalletError,
  calculate,
  claim,
  release,
  settle,
  fingerprint,
  type Ticket,
} from "../finance/wallet.js";
import { priceReferral } from "../agents/agentCommission.js";
import { findActiveRule } from "../rules/rules.js";
import { isRestricted } from "../operations/accessPolicy.js";
//
// Public endpoints behind the "Buy Plan" page (/safar-suraksha/:slug/apply).
// Flow: 1 driver details (the fields of Lawyered's Register Subscriber API) -> 2 review + plan ->
// 3 checkout / payment. After the payment the driver is registered on Lawyered (lawyeredService.ts).
import { randomBytes, randomUUID } from "node:crypto";

import {
  matchesCommercial,
  safarCommercial,
} from "../services/publicOffers.js";
import Service, { safarAvailability } from "../services/Service.js";
import type { RequestHandler } from "express";
import mongoose from "mongoose";

import SafarSurakshaApplication, {
  type SafarSurakshaApplicationDocument,
  BUSINESS_TYPES,
  DRIVER_LIMITS,
  EMAIL_PATTERN,
  PHONE_PATTERN,
} from "./SafarSurakshaApplication.js";
import { ROLES, USER_STATUS } from "../../constants/roles.js";
import type { CouponDocument } from "../coupons/Coupon.js";
import SafarSurakshaPlan, {
  calculateGstAmount,
  roundMoney,
  type SafarSurakshaPlanDocument,
} from "./SafarSurakshaPlan.js";
import User, { type UserDocument } from "../users/User.js";
import {
  CouponError,
  findUsableCoupon,
  normalizeCouponCode,
} from "../coupons/couponService.js";
import {
  PaymentError,
  captureRazorpayPayment,
  createRazorpayOrder,
  fetchRazorpayPayment,
  isRazorpayConfigured,
  isValidPaymentSignature,
  toPaise,
} from "../../integrations/razorpay/razorpayService.js";
import { syncApplicationToLawyered } from "../../integrations/lawyered/lawyeredService.js";
import { env } from "../../config/env.js";

class ValidationError extends Error {}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const readString = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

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
const findActivePlan = async (
  planId: unknown,
): Promise<SafarSurakshaPlanDocument> => {
  const id = readString(planId);

  if (!id || !mongoose.isValidObjectId(id)) {
    throw new ValidationError("Please choose a Wahano Safar Suraksha plan.");
  }

  const plan = await SafarSurakshaPlan.findOne({
    ...safarOnly,
    _id: id,
    status: "active",
  }).select("+purchaseCostPaise +providerPlanId");

  if (!plan) throw new ValidationError("The selected plan is not available.");

  if (
    plan.serviceId &&
    !(await Service.exists({ _id: plan.serviceId, code: "SAFAR_SURAKSHA" }))
  )
    throw new ValidationError("Wrong service for this plan.");
  const catalogue = await Service.findOne({ code: "SAFAR_SURAKSHA" }).select(
    "+costPaise",
  );
  if (catalogue?.commercePlanId) {
    if (
      !matchesCommercial(catalogue, plan._id) ||
      catalogue.costPaise == null ||
      catalogue.pricePaise == null ||
      catalogue.gstPercent == null ||
      catalogue.validityDays == null
    )
      throw new ValidationError("Service pricing is unavailable.");
    const effective = safarCommercial(catalogue, plan.toObject());
    plan.set({
      price: effective.price,
      validityDays: effective.validityDays,
      purchaseCostPaise: catalogue.costPaise,
    });
  }
  const product = resolveLawyeredPlanId(plan.slug, plan.providerPlanId);
  if (!product)
    throw new ValidationError(
      "This plan requires a Lawyered product mapping. Contact support.",
    );
  plan.providerPlanId = product;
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
const calculatePriceBreakdown = (
  plan: SafarSurakshaPlanDocument,
  couponAmount: number,
): PriceBreakdown => {
  const subtotalAmount = plan.price.amount;
  const discountAmount =
    couponAmount > 0 ? calculateDiscount(subtotalAmount, couponAmount) : 0;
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

const sendError = (
  res: Parameters<RequestHandler>[1],
  error: unknown,
  label: string,
): void => {
  if (
    error instanceof WalletError ||
    (error instanceof Error && (error as { status?: number }).status === 409)
  ) {
    res.status(409).json({ success: false, message: error.message });
    return;
  }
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
      message:
        Object.values(error.errors)[0]?.message ?? "Invalid request data.",
    });
    return;
  }

  console.error(`${label}:`, error);

  res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
};

// POST /api/safar-suraksha/applications/validate-coupon   (the "Apply coupon" button)
// body: { code, planId }  ->  { coupon: { code, discountAmount, subtotalAmount, totalAmount } }
// The coupon is an agent referral code: its amount is taken off the plan price the driver
// pays, and the agent who owns the code earns a commission when the order is placed.
export const validateCoupon: RequestHandler = async (req, res) => {
  try {
    const body = asRecord(req.body);

    // Make sure the plan is real and active before saying the coupon is fine
    if (
      !(await safarAvailability(body["channel"] === "mobile"))?.purchaseEnabled
    )
      throw new ValidationError("New purchases are currently unavailable.");
    const plan = await findActivePlan(body["planId"]);

    const { coupon } = await findUsableCoupon(body["code"]);

    if (coupon.maxUses || coupon.perCustomer)
      await reserve(coupon._id, normalizePhone(readString(body.phone)));
    const price = calculatePriceBreakdown(plan, discount(coupon));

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

export interface PreparedOrder {
  termsAcceptance?: SafarSurakshaApplicationDocument["termsAcceptance"];
  ticket?: Ticket;
  driver: DriverFields;
  existingUser: UserDocument | null; // the driver's account if they already have one
  plan: SafarSurakshaPlanDocument;
  partnerRole?: UserDocument["role"];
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
// The price and GST rate come from the database and the discount from the coupon
// — nothing money-related is taken from the browser. Total = (price - discount) + GST.
export const prepareOrder = async (
  body: Record<string, unknown>,
  authenticated?: UserDocument,
): Promise<PreparedOrder> => {
  const driver = readDriver(body["driver"]);
  if (await isRestricted(driver.phone))
    throw new ValidationError("This mobile number is blocked.");
  if (!(await safarAvailability(body["channel"] === "mobile"))?.purchaseEnabled)
    throw new ValidationError("New purchases are currently unavailable.");
  const plan = await findActivePlan(body["planId"]);
  if (!env.demo && !isLawyeredConfigured())
    throw new ValidationError("Safar registration is temporarily unavailable.");

  // A driver is also a user. Check for an existing account NOW (before any payment is taken).
  const mobile = body["channel"] === "mobile";
  if (
    mobile &&
    (plan.price.isPlaceholder ||
      !Number.isSafeInteger(plan.validityDays) ||
      !plan.validityDays ||
      plan.validityDays <= 0)
  )
    throw new ValidationError(
      "This plan has no confirmed pricing or validity.",
    );

  if (
    mobile &&
    (!authenticated ||
      authenticated.role !== ROLES.DRIVER ||
      normalizePhone(authenticated.phone ?? "") !== driver.phone ||
      authenticated.email !== driver.email)
  )
    throw new ValidationError(
      "Use the registered mobile number and email for this purchase.",
    );
  const phonePattern = new RegExp(
    "^(?:(?:\\+?91|0)[ ()-]*)?" + driver.phone.split("").join("[ ()-]*") + "$",
  );
  const matches = await User.find({
    $or: [
      { email: driver.email },
      { phone: mobile ? phonePattern : driver.phone },
    ],
  });

  let existingUser: UserDocument | null = null;

  if (matches.length > 0) {
    const sameDriver = matches.find(
      (user) =>
        matches.length === 1 &&
        user.role === ROLES.DRIVER &&
        user.email === driver.email &&
        (mobile
          ? String(user._id) === String(authenticated?._id)
          : user.phone === driver.phone),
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
      if (emailMatches && !phoneMatches)
        throw new ValidationError(EMAIL_EXISTS_MESSAGE);
      if (phoneMatches && !emailMatches)
        throw new ValidationError(PHONE_EXISTS_MESSAGE);

      throw new ValidationError(ACCOUNT_EXISTS_MESSAGE);
    }

    if (sameDriver.status === "suspended")
      throw new ValidationError("This account is blocked.");
    existingUser = sameDriver;
  }

  const couponCode = normalizeCouponCode(body["couponCode"]);

  let partnerRole: UserDocument["role"] | undefined;
  let couponSnapshot: PreparedOrder["couponSnapshot"] = null;
  let couponAmount = 0;

  if (couponCode) {
    const { coupon, agent } = await findUsableCoupon(couponCode);

    // An agent cannot earn commission on their own registration (admin coupons have no agent)
    if (
      agent &&
      (agent.email === driver.email ||
        (agent.phone && agent.phone === driver.phone))
    ) {
      throw new CouponError("You cannot use your own referral coupon.");
    }

    if (coupon.maxUses || coupon.perCustomer)
      await reserve(coupon._id, driver.phone);
    partnerRole = agent?.role;
    couponAmount = discount(coupon);

    couponSnapshot = {
      code: coupon.code,
      couponId: coupon._id,
      agent: coupon.agent,
      // Only agent coupons earn commission; an admin coupon is just a discount
      commissionAmount: 0,
      discountAmount: calculateDiscount(plan.price.amount, discount(coupon)),
    };
  }

  const price = calculatePriceBreakdown(plan, couponAmount);

  return {
    driver,
    existingUser,
    plan,
    partnerRole,
    couponSnapshot,
    subtotalAmount: price.subtotalAmount,
    gstPercent: price.gstPercent,
    gstAmount: price.gstAmount,
    totalAmount: price.totalAmount,
  };
};

// A short-lived, order-specific status receipt. Never accept a client-provided application ID.
const receiptAudience = "safar-activation";
export const activationStatus: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store");
  let id: string;
  try {
    const payload = jwt.verify(req.body?.receipt, env.JWT_SECRET, {
      audience: receiptAudience,
      algorithms: ["HS256"],
    });
    if (
      typeof payload === "string" ||
      !payload.sub ||
      !mongoose.isObjectIdOrHexString(payload.sub)
    )
      throw new Error();
    id = payload.sub;
  } catch {
    res.status(403).json({ message: "Invalid or expired receipt." });
    return;
  }
  const record = await SafarSurakshaApplication.findOne({
    _id: id,
    status: "confirmed",
  }).select("lawyered plan.providerPlanId activatedAt expiresAt");
  if (!record) {
    res.status(404).json({ message: "Order unavailable." });
    return;
  }
  const state = coverage(record);
  let portal: string | undefined;
  if (state === "active" && env.LAWYERED_LOGIN_URL) {
    try {
      const url = new URL(env.LAWYERED_LOGIN_URL);
      if (url.protocol === "https:" && !url.username && !url.password)
        portal = url.href;
    } catch {
      /* Missing or invalid configuration must never select a staging URL. */
    }
  }
  res.json({ success: true, state, portal });
};
const formatApplication = (application: SafarSurakshaApplicationDocument) => ({
  activationReceipt: jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: String(application._id),
    audience: receiptAudience,
    expiresIn: "15m",
  }),
  walletDiscountPaise: application.walletDiscountPaise ?? 0,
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
const ensureDriverUser = async (
  order: PreparedOrder,
): Promise<UserDocument | null> => {
  if (order.existingUser) return order.existingUser;

  try {
    // The form no longer asks for a password (it is not a field of the Lawyered API), but the
    // account needs one. A long random one is set; nobody knows it, so the driver cannot log
    // in until an admin sets a password for them (Admin > Users > edit). It is hashed by the
    // pre-save hook in the User model.
    const driver = await User.create({
      name: order.driver.name,
      email: order.driver.email,
      phone: order.driver.phone,
      password: randomBytes(24).toString("base64url"),
      role: ROLES.DRIVER,
      status: USER_STATUS.ACTIVE,
    });
    await alertAdmin(
      "driver.registered",
      driver.id,
      "Driver registered",
      "Drivers · " + driver.id,
      safar,
    );
    return driver;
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
// with: npx tsx server/maintenance/retryLawyeredSync.ts
const queueLawyeredSync = (
  application: SafarSurakshaApplicationDocument,
): void => {
  void syncApplicationToLawyered(application._id).catch((error: unknown) => {
    console.error(
      `Lawyered sync error (${application.applicationNumber}):`,
      error,
    );
  });
};

export const saveApplication = async (
  order: PreparedOrder,
  payment: { provider: "razorpay"; orderId: string; paymentId: string } | null,
  freeKey?: string,
): Promise<SafarSurakshaApplicationDocument> => {
  const user = await ensureDriverUser(order);

  const paidAt = new Date();
  for (let attempt = 0; ; attempt++) {
    const snapshot =
      payment && order.couponSnapshot?.agent && order.partnerRole
        ? await priceReferral(
            order.couponSnapshot.agent,
            order.partnerRole,
            paidAt,
            order.ticket!._id,
          )
        : undefined;
    try {
      return await SafarSurakshaApplication.create({
        termsAcceptance: order.termsAcceptance,
        freeKey,
        commissionOrdinal: snapshot?.commissionOrdinal,
        commissionVersion: snapshot?.commissionVersion,
        commissionMonth: snapshot?.commissionMonth,
        commissionRole: order.partnerRole,
        walletCheckout: order.ticket?._id,
        walletDiscountPaise: order.ticket?.discount ?? 0,
        applicationNumber: makeApplicationNumber(),
        user: user ? user._id : null,
        driver: order.driver,
        plan: {
          planId: order.plan._id,
          providerPlanId: order.plan.providerPlanId,
          slug: order.plan.slug,
          name: order.plan.name.en,
          providerName: order.plan.provider.name,
          priceAmount: order.plan.price.amount,
          validityDays: order.plan.validityDays,
          purchaseCostPaise: order.plan.purchaseCostPaise,
          pricePeriod: order.plan.validityDays
            ? "fixed"
            : (order.plan.price.period ?? "fixed"),
        },
        coupon: order.couponSnapshot
          ? {
              ...order.couponSnapshot,
              commissionAmount: snapshot?.commissionAmount ?? 0,
            }
          : null,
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
              paidAt,
            }
          : null,
        // Paid (or free) orders are confirmed straight away
        status: "confirmed",
      });
    } catch (error) {
      const conflict = error as {
        code?: number;
        keyPattern?: Record<string, number>;
      };
      if (
        attempt >= 10 ||
        conflict.code !== 11000 ||
        !conflict.keyPattern?.commissionOrdinal
      )
        throw error;
    }
  }
};

// ---------------------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------------------

// POST /api/safar-suraksha/applications/payment-order   (step 1 of "Pay" — opens the gateway popup)
// body: { driver, planId, couponCode? }
// -> { paymentRequired: false }                                   when the total is ₹0
// -> { paymentRequired: true, payment: { gateway: "razorpay", keyId, orderId, amount, currency } }
export const previewWallet: RequestHandler = async (req, res) => {
  try {
    const order = await prepareOrder(asRecord(req.body), req.user);
    const { result } = await calculate(
      order,
      req.user?.role === "driver" ? String(req.user._id) : undefined,
      false,
    );
    res.set("Cache-Control", "private, no-store").json({
      ...result,
      subtotal: order.subtotalAmount,
      couponDiscount: order.couponSnapshot?.discountAmount ?? 0,
      gstPercent: order.gstPercent,
      requestKey: randomUUID(),
    });
  } catch (error) {
    sendError(res, error, "Preview wallet");
  }
};
export const cancelWallet: RequestHandler = async (req, res) => {
  const id = readString(req.body?.checkout);
  if (mongoose.isObjectIdOrHexString(id)) {
    const ticket = await Checkout.findOne({
      _id: id,
      driver: req.user!._id,
      state: "open",
      wallet: { $exists: true },
    });
    if (ticket) await release(ticket._id);
  }
  res.json({ success: true });
};
export const createPaymentOrder: RequestHandler = async (req, res) => {
  let ticket: Ticket | undefined;
  try {
    const body = asRecord(req.body),
      order = await prepareOrder(body, req.user);
    if (!acceptServiceTerms(req, res, "SAFAR_SURAKSHA")) return;
    order.termsAcceptance = res.locals.termsAcceptance;
    const calc = await calculate(
      order,
      req.user?.role === "driver" ? String(req.user._id) : undefined,
      true,
      body.walletVersion,
    );
    ticket = calc.ticket;
    if (ticket && order.couponSnapshot)
      await reserve(
        order.couponSnapshot.couponId,
        order.driver.phone,
        String(ticket._id),
      );
    const checkout = ticket?.wallet ? ticket.id : undefined;
    if (calc.result.total <= 0) {
      res.status(200).json({ success: true, paymentRequired: false, checkout });
      return;
    }
    if (order.couponSnapshot?.agent && order.partnerRole) {
      try {
        await findActiveRule("commission", "SAFAR_SURAKSHA");
      } catch (error) {
        if ((error as { status?: number }).status !== 409) throw error;
        throw new ValidationError(
          "Partner commission settings are invalid; contact the administrator before paying.",
        );
      }
    }
    if (!isRazorpayConfigured())
      throw new PaymentError(
        "Online payment is not available right now. Please try again later.",
      );
    const razorpayOrder = await openOrder(
      { application: order.plan._id },
      {
        amountInPaise: toPaise(calc.result.total),
        receipt: makeApplicationNumber(),
        notes: {
          plan: order.plan.slug,
          phone: order.driver.phone,
          ...(order.couponSnapshot
            ? { coupon: order.couponSnapshot.code }
            : {}),
        },
      },
      createRazorpayOrder,
    );
    if (
      !ticket ||
      razorpayOrder.amount !== toPaise(ticket.total) ||
      razorpayOrder.currency !== "INR"
    )
      throw new PaymentError("Payment order mismatch.");
    const reportToken = randomBytes(24).toString("hex");
    await Checkout.updateOne(
      { _id: ticket._id, state: "open" },
      {
        orderId: razorpayOrder.id,
        reportToken,
        recoveryAt: new Date(Date.now() + 30000),
        recoveryDriver: order.driver,
      },
    ).orFail();
    res.json({
      success: true,
      checkout,
      reportToken,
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
    if (ticket) {
      await release(ticket._id);
      await Checkout.updateOne(
        { _id: ticket._id, state: "cancelled" },
        { outcome: "order_error", outcomeAt: new Date() },
      );
    }
    sendError(res, error, "Create payment order error");
  }
};

async function restore(
  t: Ticket,
  body: Record<string, unknown>,
): Promise<PreparedOrder> {
  const driver = readDriver(body.driver);
  if (
    t.fingerprint !==
    fingerprint(
      driver,
      readString(body.planId),
      normalizeCouponCode(body.couponCode),
    )
  )
    throw new ValidationError("Order details changed. Use the original order.");
  const plan = SafarSurakshaPlan.hydrate(t.plan);
  const product = resolveLawyeredPlanId(plan.slug, plan.providerPlanId);
  if (!product || (plan.serviceCode && plan.serviceCode !== "SAFAR_SURAKSHA"))
    throw new ValidationError(
      "Order mapping unavailable. Contact support before trying again.",
    );
  plan.providerPlanId = product;
  const existingUser = t.driver
    ? await User.findOne({ _id: t.driver, role: "driver" })
    : null;
  if (t.driver && !existingUser)
    throw new WalletError("Driver no longer available. Contact support.");
  return {
    driver,
    existingUser,
    plan,
    termsAcceptance: t.termsAcceptance ?? undefined,
    couponSnapshot: t.coupon ?? null,
    partnerRole: t.partnerRole as PreparedOrder["partnerRole"],
    subtotalAmount: plan.price.amount,
    gstPercent: plan.price.gstPercent ?? 0,
    gstAmount: t.gst,
    totalAmount: t.total,
    ticket: t,
  };
}
const sendExisting = (
  res: Parameters<RequestHandler>[1],
  application: SafarSurakshaApplicationDocument,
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
  res: Parameters<RequestHandler>[1] | undefined,
  order: PreparedOrder,
  payment: { provider: "razorpay"; orderId: string; paymentId: string },
): Promise<void> => {
  let application: SafarSurakshaApplicationDocument;

  try {
    if (order.ticket) await claim(order.ticket);
    application = await saveApplication(order, payment);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const saved = await SafarSurakshaApplication.findOne({
        "payment.paymentId": payment.paymentId,
      });

      if (saved) {
        if (order.ticket) await settle(order.ticket, saved);
        if (res) sendExisting(res, saved);
        return;
      }
    }

    throw error;
  }

  if (order.ticket) await settle(order.ticket, application);
  else
    await purchase(
      application.applicationNumber,
      safar,
      toPaise(application.totalAmount),
      toPaise(application.coupon?.commissionAmount ?? 0),
      true,
    );
  res?.status(201).json({
    success: true,
    message: "Payment successful. Your application has been received.",
    application: formatApplication(application),
  });

  // Payment is verified and saved: register the driver on Lawyered too
  dispatch(
    { application: application._id },
    { lawyered: () => queueLawyeredSync(application) },
  );
};

// POST /api/safar-suraksha/applications/verify-payment   (step 2 — after the popup reports success)
// Razorpay body: { driver, planId, couponCode?, razorpayOrderId, razorpayPaymentId, razorpaySignature }
// The payment is checked with the gateway (so the amount really is what we expect) and only
// then is the application saved.
export const verifyPaymentAndCreateApplication: RequestHandler = async (
  req,
  res,
) => {
  try {
    const body = asRecord(req.body);

    const orderId = readString(body["razorpayOrderId"]);
    const paymentId = readString(body["razorpayPaymentId"]);
    const signature = readString(body["razorpaySignature"]);

    if (!orderId || !paymentId || !signature) {
      throw new ValidationError("Payment details are missing.");
    }

    if (!isValidPaymentSignature(orderId, paymentId, signature))
      throw new ValidationError(
        "Payment verification failed. Please contact support.",
      );
    // Coordinate signed callbacks with the recovery worker before capture.
    const until = new Date(Date.now() + 180000);
    const claim = await Checkout.collection.updateOne(
      {
        orderId,
        $or: [{ recoveryUntil: null }, { recoveryUntil: { $lt: new Date() } }],
      },
      { $set: { recoveryUntil: until } },
    );
    if (!claim.modifiedCount)
      throw new ValidationError(
        "Verification in progress. Check Payment History before retrying.",
      );
    try {
      await settleSafar(orderId, paymentId, body, res);
    } finally {
      await Checkout.collection
        .updateOne(
          { orderId, recoveryUntil: until },
          { $unset: { recoveryUntil: 1 } },
        )
        .catch(() => console.warn("Checkout lock release deferred"));
    }
  } catch (error) {
    sendError(res, error, "Verify payment error");
  }
};

export async function settleSafar(
  orderId: string,
  paymentId: string,
  body?: Record<string, unknown>,
  res?: Parameters<RequestHandler>[1],
) {
  const ticket = await Checkout.findOne({ orderId }).select("+recoveryDriver");
  const existing = await SafarSurakshaApplication.findOne({
    "payment.paymentId": paymentId,
    "payment.orderId": orderId,
  });
  if (existing) {
    if (ticket) await settle(ticket, existing);
    if (res) sendExisting(res, existing);
    return;
  }
  if (!ticket || ticket.total <= 0)
    throw new ValidationError(
      "Payment order unavailable. Contact support with your payment ID.",
    );
  const order = await restore(
    ticket,
    body ?? {
      driver: ticket.recoveryDriver,
      planId: String(ticket.plan._id),
      couponCode: ticket.coupon?.code,
    },
  );
  const expectedPaise = toPaise(order.totalAmount);

  let payment = await fetchRazorpayPayment(paymentId);

  if (
    payment.amount_refunded ||
    !matchesPayment(payment, paymentId, orderId, expectedPaise)
  ) {
    throw new ValidationError(
      "Payment amount did not match the order. Please contact support.",
    );
  }

  // Reacquire an expired reservation before manual capture. Already captured
  // orders must be honoured at their original price even on a delayed callback.
  if (payment.status === "authorized") {
    if (
      order.couponSnapshot &&
      (ticket.state === "cancelled" ||
        (ticket.expires && ticket.expires <= new Date()))
    )
      await reserve(
        order.couponSnapshot.couponId,
        order.driver.phone,
        String(ticket._id),
      );
    payment = await captureRazorpayPayment(paymentId, expectedPaise);
  }

  if (
    payment.amount_refunded ||
    payment.status !== "captured" ||
    !matchesPayment(payment, paymentId, orderId, expectedPaise)
  ) {
    if (
      payment.status === "failed" &&
      matchesPayment(payment, paymentId, orderId, expectedPaise)
    ) {
      await alertAdmin(
        "payment.failed",
        paymentId,
        "Payment failed",
        "Payments · Order " + orderId,
        safar,
      );
      await release(ticket._id);
      await Checkout.updateOne(
        { _id: ticket._id, state: "cancelled" },
        {
          $unset: { reportToken: 1 },
          $set: {
            outcome: "failed",
            failedPaymentId: paymentId,
            outcomeAt: new Date(),
          },
        },
      );
    }
    throw new ValidationError(
      "Your payment was not completed. Please try again.",
    );
  }

  await finishPayment(res, order, {
    provider: "razorpay",
    orderId,
    paymentId,
  });
}

// POST /api/safar-suraksha/applications
// Only for orders whose total is ₹0 after the coupon. Anything that costs money has to go
// through payment-order + verify-payment above.
export const createSafarSurakshaApplication: RequestHandler = async (
  req,
  res,
) => {
  try {
    const body = asRecord(req.body);
    const key = readString(body.checkout);
    const ticket =
      key && mongoose.isObjectIdOrHexString(key) && req.user?.role === "driver"
        ? await Checkout.findOne({ _id: key, driver: req.user._id, total: 0 })
        : null;
    if (key && !ticket) throw new WalletError("Checkout unavailable.");
    if (ticket) {
      const saved = await SafarSurakshaApplication.findOne({
        walletCheckout: ticket._id,
      });
      if (saved) {
        await settle(ticket, saved);
        sendExisting(res, saved);
        return;
      }
      if (
        ticket.state === "cancelled" ||
        (ticket.state === "open" &&
          ticket.expires &&
          ticket.expires <= new Date())
      )
        throw new WalletError("Checkout expired. Refresh your total.");
    }
    const order = ticket
      ? await restore(ticket, body)
      : await prepareOrder(body, req.user);
    if (!acceptServiceTerms(req, res, "SAFAR_SURAKSHA")) return;
    order.termsAcceptance = res.locals.termsAcceptance;
    if (order.totalAmount > 0)
      throw new ValidationError("Payment is required to place this order.");
    const freeKey = readString(body.freeKey);
    if (freeKey && !/^[a-f0-9-]{36}$/.test(freeKey))
      throw new ValidationError("Invalid checkout key.");
    const reservation = String(ticket?._id ?? new mongoose.Types.ObjectId());
    if (!ticket && order.couponSnapshot)
      await reserve(
        order.couponSnapshot.couponId,
        order.driver.phone,
        reservation,
      );
    if (ticket) await claim(ticket);
    let application: SafarSurakshaApplicationDocument;
    try {
      application = await saveApplication(order, null, freeKey || undefined);
    } catch (error) {
      if (ticket && (error as { code?: number }).code === 11000) {
        const saved = await SafarSurakshaApplication.findOne({
          walletCheckout: ticket._id,
        });
        if (saved) {
          await settle(ticket, saved);
          sendExisting(res, saved);
          return;
        }
      }
      if (!ticket && freeKey && (error as { code?: number }).code === 11000)
        throw new CouponError("This checkout has already been submitted.");
      throw error;
    } finally {
      if (!ticket && order.couponSnapshot) await releaseCoupon(reservation);
    }
    if (ticket) await settle(ticket, application);
    else await purchase(application.applicationNumber, safar, 0, 0, false);
    res.status(201).json({
      success: true,
      message: "Your application has been received.",
      application: formatApplication(application),
    });

    // Free (₹0) order: nothing to pay, register the driver on Lawyered too
    dispatch(
      { application: application._id },
      { lawyered: () => queueLawyeredSync(application) },
    );
  } catch (error) {
    sendError(res, error, "Create Safar Suraksha application error");
  }
};

// One-time checkout signal for reporting only. Never touches payment or wallet state.
export const reportAttempt: RequestHandler = async (req, res) => {
  const token = readString(req.body?.reportToken),
    paymentId = readString(req.body?.paymentId);
  if (!/^[a-f0-9]{48}$/.test(token)) {
    res.status(400).json({ success: false, message: "Invalid attempt token." });
    return;
  }
  let failedConfirmed = false;
  const ticket = await Checkout.findOneAndUpdate(
    {
      orderId: readString(req.body?.orderId),
      reportToken: token,
      state: { $in: ["open", "cancelled"] },
    },
    {
      $unset: { reportToken: 1 },
      $set: {
        outcome: req.body?.dismissed === true ? "dismissed" : "unverified",
        outcomeAt: new Date(),
      },
    },
  );
  if (ticket && req.body?.dismissed === true && ticket.coupon)
    await release(ticket._id);
  if (ticket && /^pay_[a-zA-Z0-9]+$/.test(paymentId)) {
    try {
      const p = await fetchRazorpayPayment(paymentId);
      if (
        p.id === paymentId &&
        p.order_id === ticket.orderId &&
        p.status === "failed" &&
        p.currency === "INR" &&
        p.amount === toPaise(ticket.total)
      ) {
        failedConfirmed = true;
        await alertAdmin(
          "payment.failed",
          p.id,
          "Payment failed",
          "Payments · Order " + ticket.orderId,
          safar,
        );
        await release(ticket._id);
        await Checkout.updateOne(
          { _id: ticket._id, state: { $in: ["open", "cancelled"] } },
          { outcome: "failed", failedPaymentId: p.id, outcomeAt: new Date() },
        );
      }
    } catch {
      console.warn("Could not verify failed checkout", ticket.id);
    }
  }
  res.json({ success: true, failedConfirmed });
};
