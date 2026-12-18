import { isRestricted } from "../operations/accessPolicy.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { ROLES, USER_STATUS } from "../../constants/roles.js";
import { AUTH_COOKIE_NAME, } from "../../middleware/authMiddleware.js";
import User from "../users/User.js";
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000; // 1 day (keep in sync with JWT_EXPIRES_IN)
const cookieOptions = () => ({
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
});
const createToken = (userId, version = 0) => {
    const payload = { userId: userId.toString(), version };
    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN,
    });
};
const formatUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? null,
    role: user.role,
    reviewPermissions: user.role === ROLES.SUB_ADMIN ? (user.reviewPermissions ?? []) : undefined,
    status: user.status,
    lastLogin: user.lastLogin,
});
// POST /api/auth/login  (all roles)
export const login = async (req, res) => {
    try {
        const { email, password } = (req.body ?? {});
        if (typeof email !== "string" ||
            typeof password !== "string" ||
            !email ||
            !password) {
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
        if (!user ||
            (req.body.portal === "admin" &&
                user.role !== ROLES.ADMIN &&
                user.role !== ROLES.SUB_ADMIN) ||
            !(await user.comparePassword(password))) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
            return;
        }
        if (user.status !== USER_STATUS.ACTIVE ||
            user.blockedAt ||
            (await isRestricted(user.phone))) {
            res.status(403).json({
                success: false,
                message: user.status === USER_STATUS.PENDING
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
    }
    catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// Roles that may sign in with mobile number + password. Admin is NOT allowed here.
const MOBILE_LOGIN_ROLES = [
    ROLES.ON_ROLE_AGENT,
    ROLES.OFF_ROLE_AGENT,
    ROLES.DRIVER,
];
// "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
const normalizePhone = (value) => {
    const digits = value.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91"))
        return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0"))
        return digits.slice(1);
    return digits;
};
const MOBILE_PATTERN = /^[6-9]\d{9}$/;
// POST /api/auth/login-mobile  (agents + drivers only)
export const loginWithMobile = async (req, res) => {
    try {
        const { phone, password } = (req.body ?? {});
        if (typeof phone !== "string" ||
            typeof password !== "string" ||
            !phone ||
            !password) {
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
        const user = await User.findOne({ phone: mobile }).select("+password +blockedAt +sessionVersion");
        res.locals.account = user?._id;
        // Same message for "no user", "wrong password" and "admin account" so nothing is leaked.
        if (!user ||
            !MOBILE_LOGIN_ROLES.includes(user.role) ||
            (req.body.role !== undefined && req.body.role !== user.role) ||
            !(await user.comparePassword(password))) {
            res.status(401).json({
                success: false,
                message: "Invalid mobile number or password.",
            });
            return;
        }
        if (user.status !== USER_STATUS.ACTIVE ||
            user.blockedAt ||
            (await isRestricted(user.phone))) {
            res.status(403).json({
                success: false,
                message: user.status === USER_STATUS.PENDING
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
    }
    catch (error) {
        console.error("Mobile login error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};
// GET /api/auth/me   (after protect)
export const getMe = (req, res) => {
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
export const logout = (_req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, cookieOptions());
    res.status(200).json({
        success: true,
        message: "Logout successful.",
    });
};
//# sourceMappingURL=authController.js.map