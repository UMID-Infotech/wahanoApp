import { createHash, randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import express from "express";
import mongoose from "mongoose";
import User from "../users/User.js";
import { isRestricted } from "../operations/accessPolicy.js";
import { env } from "../../config/env.js";
import { readSettings, readSmtpSettings } from "../notifications/settings.js";
import { smtpChannel } from "../notifications/email.js";
const lifetime = 15 * 60_000;
const digest = (value) => createHash("sha256").update(value).digest("hex");
const active = {
    role: {
        $in: ["admin", "sub_admin", "on_role_agent", "off_role_agent"],
    },
    status: "active",
    blockedAt: null,
};
const Reset = mongoose.model("AdminReset", new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    digest: { type: String, required: true, unique: true },
    binding: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
}));
const Limit = mongoose.model("RecoveryLimit", new mongoose.Schema({
    _id: String,
    count: Number,
    expiresAt: { type: Date, expires: 0 },
}));
async function allowed(key, max) {
    const bucket = Math.floor(Date.now() / lifetime);
    const record = await Limit.findOneAndUpdate({ _id: digest(bucket + ":" + key) }, {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date((bucket + 1) * lifetime) },
    }, { upsert: true, returnDocument: "after" });
    return (record.count ?? 0) <= max;
}
export function appOrigin(value, local = false) {
    if (!value)
        return;
    try {
        const url = new URL(value);
        if ((local
            ? url.protocol === "http:" &&
                ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
            : url.protocol === "https:") &&
            !url.username &&
            !url.password &&
            url.pathname === "/" &&
            !url.search &&
            !url.hash)
            return url.origin;
        return undefined;
    }
    catch {
        return undefined;
    }
}
const binding = (user) => digest(JSON.stringify([
    user.role,
    user.email,
    user.password,
    user.sessionVersion ?? 0,
]));
export function recoveryRouter(send, base) {
    const router = express.Router();
    async function issue(email, ip, portal) {
        if (!send ||
            !base ||
            !(await allowed("request:" + ip, 8)) ||
            !(await allowed("email:" + email, 3)))
            return;
        const roles = portal === "agent"
            ? ["on_role_agent"]
            : portal === "franchise"
                ? ["off_role_agent"]
                : ["admin", "sub_admin"];
        const user = await User.findOne({
            ...active,
            role: { $in: roles },
            email,
        }).select("+password +sessionVersion");
        if (!user || (await isRestricted(user.phone)))
            return;
        const token = randomBytes(32).toString("hex");
        const key = digest(token);
        await Reset.updateOne({ _id: user._id }, {
            $set: {
                digest: key,
                binding: binding(user),
                expiresAt: new Date(Date.now() + lifetime),
            },
        }, { upsert: true });
        const link = base +
            "/wahano/" +
            (user.role === "on_role_agent"
                ? "agent"
                : user.role === "off_role_agent"
                    ? "franchise"
                    : "admin") +
            "/reset-password#" +
            token;
        const note = "This link works once and expires in 15 minutes. If you did not request it, ignore this email.";
        try {
            await send({
                to: user.email,
                messageId: "<" + randomUUID() + "@wahano.in>",
                subject: "WAHANO | Reset your password",
                text: "Reset your WAHANO password\n" + link + "\n" + note,
                html: '<main style="font:16px Arial;color:#102044;padding:24px"><strong>WAHANO</strong><h2>Reset your password</h2><p><a style="color:#2256df" href="' +
                    link +
                    '">Reset Password</a></p><p>' +
                    note +
                    "</p></main>",
            });
        }
        catch (error) {
            const code = error instanceof Error && "code" in error ? String(error.code) : "";
            const reason = [
                "EAUTH",
                "ETIMEDOUT",
                "ECONNECTION",
                "ESOCKET",
                "ETLS",
                "EENVELOPE",
                "EDNS",
            ].includes(code)
                ? code
                : "SMTP";
            console.error("[auth] Password reset email delivery failed (" + reason + ").");
            await Reset.deleteOne({ digest: key });
        }
    }
    router.post("/forgot-password", (req, res) => {
        const input = req.body?.email;
        res.set("Cache-Control", "no-store").json({
            message: "If the email matches an eligible account, a reset link will be sent. It expires in 15 minutes.",
        });
        if (typeof input === "string" &&
            input.length <= 254 &&
            /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(input.trim()))
            void issue(input.trim().toLowerCase(), req.ip ?? "unknown", req.body?.portal).catch(() => console.error("[auth] Password recovery unavailable."));
    });
    router.post("/reset-password", async (req, res) => {
        res.set("Cache-Control", "no-store");
        const { token, password, confirmPassword } = req.body ?? {};
        const invalid = () => res.status(400).json({
            message: "Invalid or expired link. Please request a new one.",
        });
        try {
            if (!(await allowed("reset:" + (req.ip ?? "unknown"), 20)))
                return res
                    .status(429)
                    .json({ message: "Too many attempts. Try again in 15 minutes." });
            if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
                return invalid();
            if (typeof password !== "string" ||
                password.trim().length < 8 ||
                Buffer.byteLength(password) > 72 ||
                password !== confirmPassword)
                return res.status(400).json({
                    message: "Passwords must match and contain at least 8 characters and at most 72 bytes.",
                });
            const query = { digest: digest(token), expiresAt: { $gt: new Date() } };
            const reset = await Reset.findOne(query);
            if (!reset)
                return invalid();
            const user = await User.findOne({ ...active, _id: reset._id }).select("+password +sessionVersion");
            if (!user ||
                reset.binding !== binding(user) ||
                (await isRestricted(user.phone)))
                return invalid();
            // Atomic claim after hashing. A newer request, expiry or concurrent use invalidates this claim.
            const hash = await bcrypt.hash(password, 10);
            if (!(await Reset.findOneAndDelete({
                ...query,
                expiresAt: { $gt: new Date() },
            })))
                return invalid();
            const result = await User.updateOne({
                ...active,
                role: user.role,
                _id: user._id,
                email: user.email,
                password: user.password,
                sessionVersion: user.sessionVersion ?? null,
            }, { $set: { password: hash }, $inc: { sessionVersion: 1 } });
            if (!result.modifiedCount)
                return invalid();
            return res.json({
                message: "Password updated. Sign in with your new password.",
            });
        }
        catch {
            return res.status(503).json({
                message: "Password reset unavailable. Please try again later.",
            });
        }
    });
    return router;
}
// Only recovery may opt into local delivery. Business notifications keep their own settings.
export function configuredRecovery(vars, demo, production, transport = smtpChannel) {
    const local = !production && vars.WAHANO_ALLOW_LOCAL_PASSWORD_RESET_EMAIL === "true";
    const config = local
        ? readSmtpSettings(vars)
        : readSettings(vars, demo, production);
    if (config.mode === "simulate") {
        console.info("[auth] Demo password reset simulated. No email will be sent.");
        return recoveryRouter(async () => { }, "http://localhost:5173");
    }
    if (config.mode !== "smtp") {
        if (local)
            console.warn("[auth] Local reset email disabled. Check WAHANO_EMAIL_ENABLED and SMTP settings.");
        return recoveryRouter();
    }
    const origin = appOrigin(vars.WAHANO_APP_URL, local);
    if (!origin) {
        console.error("[auth] Password reset disabled. Set WAHANO_APP_URL to " +
            (local
                ? "a local HTTP origin such as http://localhost:5173."
                : "an HTTPS origin."));
        return recoveryRouter();
    }
    const channel = transport(config);
    if (channel.mode !== "smtp")
        return recoveryRouter();
    if (local)
        console.info("[auth] Local password reset SMTP enabled for " + origin);
    return recoveryRouter(async (message) => {
        await channel.deliver(message);
        if (local)
            console.info("[auth] SMTP accepted the password reset email.");
    }, origin);
}
export default configuredRecovery(process.env, env.demo, env.isProduction);
//# sourceMappingURL=recovery.js.map