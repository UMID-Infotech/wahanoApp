import type { RequestHandler, Response } from "express";
import { isRestricted } from "../modules/operations/accessPolicy.js";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { USER_STATUS, type Role } from "../constants/roles.js";
import User from "../modules/users/User.js";

export const AUTH_COOKIE_NAME = "token";

export interface AuthTokenPayload {
  userId: string;
  version?: number;
  driverOtp?: true;
}

// Apply only to new purchases. Already charged payments must remain verifiable.
export function hasDriverOtp(res: Response) {
  if (res.locals.driverOtp === true) return true;
  res
    .status(403)
    .json({
      message:
        "Sign out and log in with your mobile OTP to continue this purchase.",
    });
  return false;
}

// Verifies the JWT cookie and attaches the user to req.user
export const protect: RequestHandler = async (req, res, next) => {
  try {
    const token: unknown = req.cookies?.[AUTH_COOKIE_NAME];

    if (typeof token !== "string" || !token) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;

    const user = await User.findById(decoded.userId).select(
      "+sessionVersion +blockedAt",
    );

    if (
      !user ||
      user.status !== USER_STATUS.ACTIVE ||
      user.blockedAt ||
      (decoded.version ?? 0) !== (user.sessionVersion ?? 0) ||
      (await isRestricted(user.phone))
    ) {
      res.status(401).json({
        success: false,
        message: "Account not available.",
      });
      return;
    }

    res.locals.driverOtp = decoded.driverOtp === true && !!user.phone;
    req.user = user;

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired session.",
    });
  }
};

// Use AFTER protect:  router.get("/x", protect, authorizeRoles(ROLES.ADMIN), handler)
export const authorizeRoles =
  (...allowedRoles: Role[]): RequestHandler =>
  (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
      return;
    }

    next();
  };
