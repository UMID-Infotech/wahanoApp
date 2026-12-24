import { randomInt, randomUUID } from "node:crypto";
export function demoEnabled(demo, production, uri) {
    return demo && !production && uri === "mongodb://127.0.0.1:27017/wahano_demo";
}
// Single-process challenge store. Restarting the server invalidates all codes.
export function createOtp(deliver, now = Date.now) {
    const pending = new Map();
    const failures = new Map();
    const limits = new Map();
    return {
        async issue(phone, ip) {
            if (typeof phone !== "string" || !/^[6-9]\d{9}$/.test(phone))
                return null;
            const time = now();
            for (const [key, entry] of pending)
                if (time - entry.sent >= 300000)
                    pending.delete(key);
            for (const [key, times] of limits)
                if (time - times[times.length - 1] >= 600000)
                    limits.delete(key);
            for (const [number, times] of failures) {
                const recent = times.filter((t) => time - t < 600000);
                if (recent.length)
                    failures.set(number, recent);
                else
                    failures.delete(number);
            }
            if ((failures.get(phone)?.length ?? 0) >= 5)
                return false;
            const keys = ["phone:" + phone, "ip:" + ip];
            const buckets = keys.map((key) => (limits.get(key) ?? []).filter((t) => time - t < 600000));
            if (time - (buckets[0].at(-1) ?? -Infinity) < 30000 ||
                buckets[0].length >= 5 ||
                buckets[1].length >= 20 ||
                limits.size > 5000)
                return false;
            keys.forEach((key, i) => limits.set(key, [...buckets[i], time]));
            const id = randomUUID();
            const code = String(randomInt(10000)).padStart(4, "0");
            // Reserve quota before network I/O. Never activate a rejected challenge.
            try {
                await deliver(code, id.slice(0, 6), phone);
            }
            catch {
                throw new Error("OTP delivery failed");
            }
            if ((failures.get(phone)?.length ?? 0) >= 5)
                return false;
            pending.set(phone, { id, code, sent: time });
            return { challenge: id, resendSeconds: 30 };
        },
        consume(phone, challenge, code) {
            if (typeof phone !== "string")
                return false;
            const entry = pending.get(phone);
            if (!entry || entry.id !== challenge)
                return false;
            const time = now();
            if (time - entry.sent >= 300000) {
                pending.delete(phone);
                return false;
            }
            if (entry.code === code) {
                pending.delete(phone);
                failures.delete(phone);
                return true;
            }
            // Count wrong codes per number across resends in a rolling 10-minute window.
            const attempts = (failures.get(phone) ?? []).filter((t) => time - t < 600000);
            attempts.push(time);
            failures.set(phone, attempts);
            if (attempts.length >= 5)
                pending.delete(phone);
            return false;
        },
    };
}
export function eligibleDriver(user) {
    return (user.role === "driver" &&
        user.status === "active" &&
        !user.blockedAt &&
        (!user.registration || user.registration === "approved"));
}
//# sourceMappingURL=demoOtp.js.map