// server/config/env.ts
import { createHmac } from "node:crypto";
//
// Loads .env and exposes typed, validated environment variables.
// Import `env` from here instead of reading process.env directly.
import "dotenv/config";
import { validateHosting } from "./hosting.js";
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value) {
        console.error(`${name} is not defined in the environment (.env).`);
        process.exit(1);
    }
    return value;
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
// The development scripts must stay local even with a copied production .env.
const local = process.argv.includes("--local") || process.env["NODE_ENV"] !== "production";
const demo = process.argv.includes("--demo");
if (demo && process.env["NODE_ENV"] === "production") {
    throw new Error("Demo mode is restricted to local development.");
}
const compiled = /[\\/]dist[\\/](server|jobs)\.js$/.test(process.argv[1] ?? "");
if (compiled && local && !process.argv.includes("--local"))
    throw new Error("Set NODE_ENV=production for the built server.");
const hosting = local
    ? undefined
    : validateHosting(process.argv[1]?.endsWith("jobs.js")
        ? { ...process.env, PORT: "5000" }
        : process.env);
const integration = (key) => (demo ? "" : (process.env[key] ?? ""));
export const env = {
    demo,
    NODE_ENV: local ? "development" : "production",
    PORT: hosting?.port ?? 5000,
    jobs: local ? "inline" : process.env.WAHANO_JOBS_MODE,
    CLIENT_URL: local
        ? "http://localhost:5173,http://localhost:8080,http://127.0.0.1:5173,http://127.0.0.1:8080"
        : hosting.client,
    MONGODB_URI: demo
        ? "mongodb://127.0.0.1:27017/wahano_demo"
        : local
            ? // Local mode: use LOCAL_MONGODB_URI if set (e.g. a cloud dev database),
                // otherwise fall back to the MongoDB installed on this PC.
                process.env["LOCAL_MONGODB_URI"]?.trim() ||
                    "mongodb://127.0.0.1:27017/wahano"
            : requireEnv("MONGODB_URI"),
    JWT_SECRET: demo
        ? createHmac("sha256", requireEnv("JWT_SECRET"))
            .update("wahano_demo")
            .digest("hex")
        : requireEnv("JWT_SECRET"),
    JWT_EXPIRES_IN: process.env["JWT_EXPIRES_IN"] ?? "1d",
    // ImageKit (image storage). Optional at startup; needed only when uploading images.
    IMAGEKIT_PRIVATE_KEY: integration("IMAGEKIT_PRIVATE_KEY").trim(),
    IMAGEKIT_PUBLIC_KEY: integration("IMAGEKIT_PUBLIC_KEY").trim(),
    // Razorpay (payments). Optional at startup; payment is unavailable until both are set.
    RAZORPAY_KEY_ID: integration("RAZORPAY_KEY_ID"),
    RAZORPAY_KEY_SECRET: integration("RAZORPAY_KEY_SECRET"),
    // Lawyered platform (driver is registered there as a subscriber after a successful payment).
    // Optional at startup; the sync is skipped until the base URL, client id and secret are set.
    LAWYERED_BASE_URL: integration("LAWYERED_BASE_URL")
        .trim()
        .replace(/\/+$/, ""),
    LAWYERED_LOGIN_URL: integration("LAWYERED_LOGIN_URL").trim(),
    LAWYERED_CLIENT_ID: integration("LAWYERED_CLIENT_ID").trim(),
    LAWYERED_CLIENT_SECRET: integration("LAWYERED_CLIENT_SECRET").trim(),
    LAWYERED_PLAN_MAP: resolveLawyeredPlanMap(),
    // Retained for legacy config readers only. Never used to route a purchase.
    LAWYERED_DEFAULT_PLAN_ID: readPositiveInt("LAWYERED_DEFAULT_PLAN_ID"),
    isProduction: !local,
};
//# sourceMappingURL=env.js.map