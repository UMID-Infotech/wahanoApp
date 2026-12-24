import { createOtp, demoEnabled } from "./demoOtp.js";

type ServerMode = { demo: boolean; isProduction: boolean; MONGODB_URI: string };

export function driverOtpService(
  mode: ServerMode,
  config = process.env,
  request = fetch,
) {
  if (mode.demo) {
    if (!demoEnabled(mode.demo, mode.isProduction, mode.MONGODB_URI))
      return null;
    return {
      channel: "demo",
      ...createOtp((code, tag) => {
        console.log(`[LOCAL DEMO ONLY] ${tag} OTP ${code}`);
      }),
    };
  }
  const key = config.TWOFACTOR_API_KEY?.trim();
  const template = config.TWOFACTOR_OTP_TEMPLATE?.trim() ?? "";
  if (
    config.TWOFACTOR_OTP_ENABLED?.trim() !== "true" ||
    !key ||
    !/^[a-zA-Z0-9_-]+$/.test(key) ||
    template === "." ||
    template === ".." ||
    /[\\/\r\n]/.test(template)
  )
    return null;

  // Manual OTP delivery. The provider URL contains secrets, never log it or follow redirects.
  return {
    channel: "sms",
    ...createOtp(async (code, _tag, phone) => {
      const suffix = template ? "/" + encodeURIComponent(template) : "";
      const url = `https://2factor.in/API/V1/${key}/SMS/91${phone}/${code}${suffix}`;
      const options: NonNullable<Parameters<typeof request>[1]> & {
        cache: "no-store";
      } = {
        method: "GET",
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(6500),
      };
      const response = await request(url, options);
      if (!response.ok) throw new Error("SMS rejected");
      const data = (await response.json()) as {
        Status?: unknown;
        Details?: unknown;
      };
      if (
        data?.Status !== "Success" ||
        typeof data.Details !== "string" ||
        !data.Details.trim()
      )
        throw new Error("SMS not accepted");
    }),
  };
}
