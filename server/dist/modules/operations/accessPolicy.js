import { Login, Restriction } from "./models.js";
export const mobile = (raw) => raw.replace(/\D/g, "").replace(/^(?:91|0)(?=[6-9]\d{9}$)/, "");
export async function isRestricted(phone) {
    return Boolean(phone &&
        (await Restriction.exists({ phone: mobile(phone), blocked: true })));
}
// Apply before both OTP dispatch and verification when the provider is connected.
export async function canUseOtp(phone) {
    return /^[6-9]\d{9}$/.test(mobile(phone)) && !(await isRestricted(phone));
}
export const recordLogin = (req, res, next) => {
    const path = req.path.toLowerCase().replace(/\/$/, "");
    if (req.method === "POST" &&
        ["/login", "/login-mobile", "/logout"].includes(path)) {
        const logout = path === "/logout", byPhone = path === "/login-mobile";
        const ua = req.get("user-agent") ?? "";
        const browser = [
            ["Edg", "Edge"],
            ["OPR", "Opera"],
            ["Firefox|FxiOS", "Firefox"],
            ["Chrome|CriOS", "Chrome"],
            ["Safari", "Safari"],
        ].find(([pattern]) => new RegExp(pattern + "/").test(ua))?.[1] ??
            "Other";
        const device = ua.match(/Android|iPhone|iPad|Windows|Macintosh|Linux/i)?.[0] ?? "Other";
        const raw = byPhone ? req.body?.phone : req.body?.email;
        const identity = typeof raw === "string"
            ? byPhone
                ? mobile(raw).slice(-10)
                : raw.trim().toLowerCase().slice(0, 160)
            : "";
        res.once("finish", () => {
            if (logout && res.statusCode >= 400)
                return;
            void Login.create({
                user: req.user?._id ?? res.locals.account,
                identity: logout ? req.user?.email : identity,
                result: logout
                    ? "logout"
                    : res.statusCode === 403
                        ? "blocked"
                        : res.statusCode < 300
                            ? "success"
                            : "failed",
                platform: /mobile|android|ipad/i.test(ua) ? "mobile" : "web",
                method: logout ? "session" : byPhone ? "phone" : "email",
                ip: req.ip,
                device,
                browser,
                at: new Date(),
            }).catch(() => console.error("Login activity could not be written"));
        });
    }
    next();
};
//# sourceMappingURL=accessPolicy.js.map