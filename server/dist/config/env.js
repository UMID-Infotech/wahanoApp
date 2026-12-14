// wahano-insurance/server/config/env.ts
//
// Loads .env and exposes typed, validated environment variables.
// Import `env` from here instead of reading process.env directly.
import "dotenv/config";
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value) {
        console.error(`${name} is not defined in the environment (.env).`);
        process.exit(1);
    }
    return value;
};
// Which payment gateway is used. Set PAYMENT_GATEWAY=cashfree to use Cashfree.
// Missing, empty or any other value -> Razorpay (the default).
const resolvePaymentGateway = () => (process.env["PAYMENT_GATEWAY"] ?? "").trim().toLowerCase() === "cashfree"
    ? "cashfree"
    : "razorpay";
// Cashfree runs in "sandbox" (test keys) or "production" (live keys).
// CASHFREE_ENV=TEST -> sandbox. CASHFREE_ENV=PROD (or PRODUCTION) -> production.
const resolveCashfreeMode = () => {
    const value = (process.env["CASHFREE_ENV"] ?? "TEST").trim().toUpperCase();
    return value === "PROD" || value === "PRODUCTION" ? "production" : "sandbox";
};
// LAWYERED_PLAN_MAP='{"orzulife-family-shield":1}'  -> Wahano plan slug -> Lawyered planId
const resolveLawyeredPlanMap = () => {
    const raw = (process.env["LAWYERED_PLAN_MAP"] ?? "").trim();
    if (!raw)
        return {};
    try {
        const parsed = JSON.parse(raw);
        const map = {};
        if (typeof parsed === "object" && parsed !== null) {
            for (const [slug, value] of Object.entries(parsed)) {
                const id = Number(value);
                if (Number.isInteger(id) && id > 0)
                    map[slug] = id;
            }
        }
        return map;
    }
    catch {
        console.error("LAWYERED_PLAN_MAP is not valid JSON. Lawyered plan mapping is ignored.");
        return {};
    }
};
const readPositiveInt = (name) => {
    const value = Number(process.env[name]);
    return Number.isInteger(value) && value > 0 ? value : null;
};
export const env = {
    NODE_ENV: process.env["NODE_ENV"] ?? "development",
    PORT: Number(process.env["PORT"]) || 5000,
    CLIENT_URL: process.env["CLIENT_URL"] ?? "http://localhost:5173",
    MONGODB_URI: requireEnv("MONGODB_URI"),
    JWT_SECRET: requireEnv("JWT_SECRET"),
    JWT_EXPIRES_IN: process.env["JWT_EXPIRES_IN"] ?? "1d",
    // ImageKit (image storage). Optional at startup; needed only when uploading images.
    IMAGEKIT_PRIVATE_KEY: process.env["IMAGEKIT_PRIVATE_KEY"] ?? "",
    // Razorpay (payments). Optional at startup; payment is unavailable until both are set.
    RAZORPAY_KEY_ID: process.env["RAZORPAY_KEY_ID"] ?? "",
    RAZORPAY_KEY_SECRET: process.env["RAZORPAY_KEY_SECRET"] ?? "",
    // Payment gateway switch: "razorpay" (default) or "cashfree"
    PAYMENT_GATEWAY: resolvePaymentGateway(),
    // Cashfree (payments). Optional at startup; only needed when PAYMENT_GATEWAY=cashfree.
    CASHFREE_APP_ID: process.env["CASHFREE_APP_ID"] ?? "",
    CASHFREE_SECRET: process.env["CASHFREE_SECRET"] ?? "",
    CASHFREE_MODE: resolveCashfreeMode(),
    // Lawyered platform (driver is registered there as a subscriber after a successful payment).
    // Optional at startup; the sync is skipped until the base URL, client id and secret are set.
    LAWYERED_BASE_URL: (process.env["LAWYERED_BASE_URL"] ?? "").trim().replace(/\/+$/, ""),
    LAWYERED_CLIENT_ID: (process.env["LAWYERED_CLIENT_ID"] ?? "").trim(),
    LAWYERED_CLIENT_SECRET: (process.env["LAWYERED_CLIENT_SECRET"] ?? "").trim(),
    LAWYERED_PLAN_MAP: resolveLawyeredPlanMap(),
    // Used when a Wahano plan slug is not in LAWYERED_PLAN_MAP (leave empty to skip such plans)
    LAWYERED_DEFAULT_PLAN_ID: readPositiveInt("LAWYERED_DEFAULT_PLAN_ID"),
    isProduction: process.env["NODE_ENV"] === "production",
};
//# sourceMappingURL=env.js.map