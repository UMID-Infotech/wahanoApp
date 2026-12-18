export function validateHosting(v) {
    const fail = (name) => {
        throw new Error("Invalid hosting configuration: " + name);
    };
    if (v.NODE_ENV !== "production")
        fail("NODE_ENV");
    if (!["cron", "inline", "off"].includes(v.WAHANO_JOBS_MODE ?? ""))
        fail("WAHANO_JOBS_MODE");
    const port = Number(v.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
        fail("PORT");
    if ((v.JWT_SECRET?.trim().length ?? 0) < 32)
        fail("JWT_SECRET (minimum 32 characters)");
    function origin(raw) {
        try {
            const url = new URL(raw);
            if (url.protocol === "https:" &&
                url.origin === raw.replace(/\/$/, "") &&
                !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
                return url.origin;
        }
        catch {
            /* omit raw values */
        }
        return fail("HTTPS origin");
    }
    const site = origin(v.WAHANO_APP_URL?.trim() ?? "");
    const origins = (v.CLIENT_URL ?? "").split(",").map((s) => origin(s.trim()));
    if (!origins.includes(site))
        fail("CLIENT_URL");
    const uri = v.MONGODB_URI ?? "";
    const db = v.WAHANO_DB_NAME ?? "";
    if (!/^[a-zA-Z0-9_-]+$/.test(db) ||
        /^(admin|local|config|wahano_demo)$/i.test(db) ||
        !/^mongodb(?:\+srv)?:\/\/[^/?]+\//.test(uri) ||
        uri.split("?")[0]?.split("/").pop() !== db)
        fail("MONGODB_URI database / WAHANO_DB_NAME");
    if (v.WAHANO_ALLOW_LOCAL_PASSWORD_RESET_EMAIL === "true")
        fail("local email override");
    for (const group of [
        ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"],
        ["LAWYERED_BASE_URL", "LAWYERED_CLIENT_ID", "LAWYERED_CLIENT_SECRET"],
    ]) {
        if (group.some((k) => v[k]?.trim()) && !group.every((k) => v[k]?.trim()))
            fail(group.join(" / "));
    }
    if (v.LAWYERED_BASE_URL && !v.LAWYERED_BASE_URL.startsWith("https://"))
        fail("LAWYERED_BASE_URL");
    return { port, client: origins.join(",") };
}
//# sourceMappingURL=hosting.js.map