// Local in-memory test adapter. No HTTP routes, credentials, database or SMS.
import { randomInt, randomBytes, createHmac, timingSafeEqual } from "node:crypto";

export function mockDriverOtp({ deliver, clock = Date.now }) {
  if (process.env.NODE_ENV !== "test" && process.env.NODE_ENV !== "development")
    throw Error("Local test or development only");
  const secret = randomBytes(32);
  const pending = new Map();
  const digest = (phone, code) =>
    createHmac("sha256", secret).update(phone + ":" + code).digest();
  return {
    request(phone) {
      if (!/^[6-9]\d{9}$/.test(phone)) throw Error("Invalid mobile");
      const now = clock();
      for (const [key, item] of pending)
        if (now >= item.expires) pending.delete(key);
      const previous = pending.get(phone);
      if (previous && (now < previous.resend || previous.attempts === 0))
        throw Error("Please wait");
      const code = randomInt(100000, 1000000).toString();
      pending.set(phone, {
        hash: digest(phone, code), attempts: previous?.attempts ?? 5,
        expires: now + 300000, resend: now + 60000,
      });
      deliver(phone, code);
    },
    async verify(phone, code) {
      const item = pending.get(phone);
      if (!item || clock() >= item.expires || item.attempts === 0) return null;
      item.attempts--;
      if (typeof code !== "string" || !/^\d{6}$/.test(code) ||
          !timingSafeEqual(item.hash, digest(phone, code))) return null;
      pending.delete(phone);
      return phone;
    },
  };
}
