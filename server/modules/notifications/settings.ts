import { env } from "../../config/env.js";

type MailConfig =
  | { mode: "disabled" }
  | { mode: "simulate"; recipients: string[] }
  | {
      mode: "smtp";
      recipients: string[];
      from: string;
      host: string;
      port: number;
      user: string;
      password: string;
    };
const address = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
export function readSettings(
  vars: NodeJS.ProcessEnv,
  demo: boolean,
  production: boolean,
): MailConfig {
  if (demo) return { mode: "simulate", recipients: ["admin@example.test"] };
  if (!production) return { mode: "disabled" };
  return readSmtpSettings(vars);
}

export function readSmtpSettings(vars: NodeJS.ProcessEnv): MailConfig {
  if (vars.WAHANO_EMAIL_ENABLED !== "true") return { mode: "disabled" };
  const host = vars.SMTP_HOST?.trim(),
    port = Number(vars.SMTP_PORT ?? 587),
    user = vars.SMTP_USER?.trim(),
    password = vars.SMTP_PASSWORD;
  const recipients = [
    ...new Set(
      (vars.WAHANO_ADMIN_EMAILS ?? "")
        .split(",")
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const from = vars.SMTP_FROM?.trim();
  if (
    !host ||
    !user ||
    !password ||
    !from ||
    !address.test(from) ||
    ![465, 587].includes(port) ||
    !recipients.length ||
    !recipients.every((v) => address.test(v))
  ) {
    console.error(
      "[notifications] Invalid SMTP or recipient settings. External email disabled.",
    );
    return { mode: "disabled" };
  }
  return { mode: "smtp", recipients, from, host, port, user, password };
}
export const settings = readSettings(process.env, env.demo, env.isProduction);
if (
  env.isProduction &&
  process.env.WAHANO_EMAIL_ENABLED === "true" &&
  settings.mode !== "smtp"
)
  throw new Error("Check SMTP and recipient settings");
export type SmtpConfig = Extract<MailConfig, { mode: "smtp" }>;
