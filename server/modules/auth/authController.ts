import { removeDevice } from "../notifications/driverPush.js";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { driverOtpService } from "./otpDelivery.js";
import { eligibleDriver } from "./demoOtp.js";
import { canUseOtp, isRestricted } from "../operations/accessPolicy.js";
import type { CookieOptions, RequestHandler } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { Types } from "mongoose";

import { env } from "../../config/env.js";
import { ROLES, USER_STATUS, type Role } from "../../constants/roles.js";
import {
  AUTH_COOKIE_NAME,
  type AuthTokenPayload,
} from "../../middleware/authMiddleware.js";
import User, { type UserDocument } from "../users/User.js";

const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000; // 1 day (keep in sync with JWT_EXPIRES_IN)

const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax",
});

const createToken = (
  userId: Types.ObjectId,
  version = 0,
  expiresIn: SignOptions["expiresIn"] = env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  driverOtp = false,
): string => {
  const payload: AuthTokenPayload = { userId: userId.toString(), version };

  if (driverOtp) payload.driverOtp = true;
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn,
  });
};

const formatUser = (user: UserDocument) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone ?? null,
  role: user.role,
  reviewPermissions:
    user.role === ROLES.SUB_ADMIN ? (user.reviewPermissions ?? []) : undefined,
  status: user.status,
  lastLogin: user.lastLogin,
});

// POST /api/auth/login  (all roles)
export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = (req.body ?? {}) as {
      email?: unknown;
      password?: unknown;
    };

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password +blockedAt +sessionVersion");
    res.locals.account = user?._id;

    if (
      !user ||
      (req.body.portal === "admin" &&
        user.role !== ROLES.ADMIN &&
        user.role !== ROLES.SUB_ADMIN) ||
      !(await user.comparePassword(password))
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    if (
      user.status !== USER_STATUS.ACTIVE ||
      user.blockedAt ||
      (await isRestricted(user.phone))
    ) {
      res.status(403).json({
        success: false,
        message:
          user.status === USER_STATUS.PENDING
            ? "Your account is awaiting approval."
            : "Your account is not active. Please contact support.",
      });
      return;
    }

    user.lastLogin = new Date();
    await user.save();

    res.cookie(AUTH_COOKIE_NAME, createToken(user._id, user.sessionVersion), {
      ...cookieOptions(),
      maxAge: COOKIE_MAX_AGE,
    });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// Roles that may sign in with mobile number + password. Admin is NOT allowed here.
const MOBILE_LOGIN_ROLES: Role[] = [
  ROLES.ON_ROLE_AGENT,
  ROLES.OFF_ROLE_AGENT,
  ROLES.DRIVER,
];

// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value: string): string => {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);

  return digits;
};

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

// POST /api/auth/login-mobile  (agents + drivers only)
export const loginWithMobile: RequestHandler = async (req, res) => {
  try {
    const { phone, password } = (req.body ?? {}) as {
      phone?: unknown;
      password?: unknown;
    };

    if (
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !phone ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Mobile number and password are required.",
      });
      return;
    }

    const mobile = normalizePhone(phone);

    if (!MOBILE_PATTERN.test(mobile)) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number.",
      });
      return;
    }

    const user = await User.findOne({ phone: mobile }).select(
      "+password +blockedAt +sessionVersion",
    );
    res.locals.account = user?._id;

    // Same message for "no user", "wrong password" and "admin account" so nothing is leaked.
    if (
      !user ||
      !MOBILE_LOGIN_ROLES.includes(user.role) ||
      (req.body.role !== undefined && req.body.role !== user.role) ||
      !(await user.comparePassword(password))
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid mobile number or password.",
      });
      return;
    }

    if (
      user.status !== USER_STATUS.ACTIVE ||
      user.blockedAt ||
      (await isRestricted(user.phone))
    ) {
      res.status(403).json({
        success: false,
        message:
          user.status === USER_STATUS.PENDING
            ? "Your account is awaiting approval."
            : "Your account is not active. Please contact support.",
      });
      return;
    }

    user.lastLogin = new Date();
    await user.save();

    res.cookie(AUTH_COOKIE_NAME, createToken(user._id, user.sessionVersion), {
      ...cookieOptions(),
      maxAge: COOKIE_MAX_AGE,
    });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Mobile login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/auth/me   (after protect)
export const getMe: RequestHandler = (req, res) => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};

// POST /api/auth/logout
export const logout: RequestHandler = async (req, res) => {
  if (req.user?.role === "driver") await removeDevice(req);
  res.clearCookie(AUTH_COOKIE_NAME, cookieOptions());

  res.status(200).json({
    success: true,
    message: "Logout successful.",
  });
};

const driverOtp = driverOtpService(env);

const driverSeconds = 30 * 24 * 60 * 60;
const unavailable =
  "Driver login unavailable. Please contact the administrator.";

async function driverAccess(phone: string) {
  if (!(await canUseOtp(phone))) {
    return {
      message:
        "Your mobile number has been blacklisted. Kindly contact the administrator.",
    };
  }
  // Include historical country/trunk prefixes and formatted numbers.
  const pattern = new RegExp(
    "^(?:(?:\\+?91|0)[ ()-]*)?" + phone.split("").join("[ ()-]*") + "$",
  );
  const matches = await User.find({ phone: pattern })
    .select("+blockedAt +sessionVersion")
    .limit(2);
  if (matches.length > 1 || (matches[0] && !eligibleDriver(matches[0]))) {
    return { message: unavailable };
  }
  return { user: matches[0] };
}

export const requestDriverOtp: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store");
  if (!driverOtp) {
    res.status(503).json({
      message: "OTP login is unavailable. Check the server SMS configuration.",
    });
    return;
  }
  const phone = req.body?.phone;
  if (typeof phone !== "string" || !MOBILE_PATTERN.test(phone)) {
    res.status(400).json({ message: "Cannot issue a code for this number." });
    return;
  }
  const access = await driverAccess(phone);
  if ("message" in access) {
    res.status(403).json(access);
    return;
  }
  const result = await driverOtp
    .issue(phone, req.ip ?? "unknown")
    .catch(() => undefined);
  if (result === undefined) {
    res.status(502).json({
      message:
        "Could not confirm SMS delivery. Wait 30 seconds before retrying.",
    });
    return;
  }
  if (!result) {
    res.status(result === null ? 400 : 429).json({
      message:
        result === null
          ? "Invalid mobile number."
          : "Please wait before requesting another code. After repeated requests, wait 10 minutes.",
    });
    return;
  }
  res.json({ success: true, channel: driverOtp.channel, ...result });
};

export const verifyDriverOtp: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store");
  const { phone, challenge, code } = req.body ?? {};
  if (!driverOtp || !driverOtp.consume(phone, challenge, code)) {
    res.status(401).json({
      message: "Invalid or expired code. Check the code or request another.",
    });
    return;
  }
  try {
    const access = await driverAccess(phone);
    if ("message" in access) {
      res.status(403).json(access);
      return;
    }
    let user = access.user;
    if (!user) {
      // Required fields until profile completion. Non-deliverable placeholder address.
      user = await User.create({
        phone,
        role: ROLES.DRIVER,
        status: USER_STATUS.ACTIVE,
        name: "Driver",
        email: randomUUID() + "@driver.invalid",
        password: randomUUID(),
      });
    }
    if (!eligibleDriver(user)) {
      res.status(403).json({ message: unavailable });
      return;
    }
    user.lastLogin = new Date();
    await user.save();
    res.cookie(
      AUTH_COOKIE_NAME,
      createToken(user._id, user.sessionVersion, driverSeconds, true),
      {
        ...cookieOptions(),
        maxAge: driverSeconds * 1000,
      },
    );
    res.json({ success: true });
  } catch {
    res
      .status(500)
      .json({ message: "Unable to sign in. Please request a new code." });
  }
};

// One-use native-to-browser checkout session. Only its digest is stored, on the
// existing driver account. The raw credential travels in the URL fragment,
// never the query string; it expires in two minutes and is atomically consumed.
const checkoutDigest = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export const issueCheckoutGrant: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store");
  const user = req.user!;
  if (!eligibleDriver(user) || !user.phone) {
    res.status(403).json({ message: unavailable });
    return;
  }
  const secret = randomBytes(32).toString("hex");
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        // Preserve the original sign-in method across a one-use browser transfer.
        checkoutGrantHash: checkoutDigest(
          res.locals.driverOtp === true ? "otp:" + secret : secret,
        ),
        checkoutGrantExpiresAt: new Date(Date.now() + 120_000),
        checkoutGrantVersion: user.sessionVersion ?? 0,
      },
    },
  );
  res.json({ grant: String(user._id) + "." + secret });
};

export const exchangeCheckoutGrant: RequestHandler = async (req, res) => {
  res.set("Cache-Control", "no-store");
  const grant = typeof req.body?.grant === "string" ? req.body.grant : "";
  if (!/^[a-f0-9]{24}\.[a-f0-9]{64}$/.test(grant)) {
    res.status(400).json({ message: "Invalid checkout session." });
    return;
  }
  const [id, secret] = grant.split(".");
  const otpDigest = checkoutDigest("otp:" + secret);
  const user = await User.findOneAndUpdate(
    {
      _id: id,
      role: ROLES.DRIVER,
      status: USER_STATUS.ACTIVE,
      blockedAt: null,
      checkoutGrantHash: { $in: [checkoutDigest(secret!), otpDigest] },
      checkoutGrantExpiresAt: { $gt: new Date() },
      $expr: {
        $eq: ["$checkoutGrantVersion", { $ifNull: ["$sessionVersion", 0] }],
      },
    },
    {
      $unset: {
        checkoutGrantHash: 1,
        checkoutGrantExpiresAt: 1,
        checkoutGrantVersion: 1,
      },
    },
    { returnDocument: "before" },
  ).select("+sessionVersion +blockedAt +checkoutGrantHash");
  if (!user || !eligibleDriver(user) || (await isRestricted(user.phone))) {
    res.status(401).json({
      message: "Checkout session expired. Return to the app and try again.",
    });
    return;
  }
  const seconds = 3600;
  res.cookie(
    AUTH_COOKIE_NAME,
    createToken(
      user._id,
      user.sessionVersion,
      seconds,
      user.checkoutGrantHash === otpDigest,
    ),
    { ...cookieOptions(), maxAge: seconds * 1000 },
  );
  res.json({ success: true });
};
