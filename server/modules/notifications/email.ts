import { adminRecipients, companyBrand } from "../company/settings.js";
import { createHash, randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import User from "../users/User.js";
import { Email } from "../operations/models.js";
import { renderEmail, type BusinessEvent } from "./template.js";
import type { SmtpConfig } from "./settings.js";

type Message = ReturnType<typeof renderEmail> & {
  to: string;
  messageId: string;
};
type Deliver = (message: Message) => Promise<void>;
export type Channel =
  | { mode: "simulate"; recipients: string[] }
  | { mode: "smtp"; recipients: string[]; deliver: Deliver };
export function smtpChannel(config: SmtpConfig): Channel {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    requireTLS: true,
    auth: { user: config.user, pass: config.password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return {
    mode: "smtp",
    recipients: config.recipients,
    async deliver(message) {
      const info = await transport.sendMail({
        ...message,
        from: { name: await companyBrand(), address: config.from },
      });
      if (!info.accepted.length) throw new Error("Recipient was not accepted");
    },
  };
}
// Stable business key, independent of a retry, process restart or repeated callback.
export async function enqueueEmail(
  event: BusinessEvent,
  channel: Pick<Channel, "mode" | "recipients">,
  partnerRecipient?: string,
) {
  if (
    !event.key.trim() ||
    !event.event.trim() ||
    !event.title.trim() ||
    !event.summary.trim()
  )
    throw Error("Incomplete notification");
  await Email.init();
  const recipients =
    channel.mode === "smtp" && event.event.startsWith("admin.")
      ? await adminRecipients(channel.recipients)
      : channel.recipients;
  for (const recipient of recipients) {
    const key = createHash("sha256")
      .update(JSON.stringify([channel.mode, event.event, event.key, recipient]))
      .digest("hex");
    try {
      await Email.updateOne(
        { key },
        {
          $setOnInsert: {
            createdAt: new Date(),
            updatedAt: new Date(),
            key,
            recipient,
            partnerRecipient,
            event: event.event,
            title: event.title,
            summary: event.summary,
            occurredAt: event.at,
            mode: channel.mode,
            status: "queued",
            attempts: 0,
            nextAt: new Date(),
          },
        },
        { upsert: true, timestamps: false, runValidators: true },
      );
    } catch (error) {
      if (
        (error as { code?: number }).code !== 11000 ||
        !(await Email.exists({ key }))
      )
        throw error;
    }
  }
}

const limit = 5;
export async function processOne(channel: Channel, now = new Date()) {
  const lease = randomUUID();
  // A lost worker may have handed an email to SMTP. Flag it for review, never blindly resend.
  await Email.updateMany(
    { mode: channel.mode, status: "sending", leaseUntil: { $lte: now } },
    {
      $set: { status: "failed", errorCode: "DELIVERY_UNKNOWN" },
      $unset: { lease: 1, leaseUntil: 1 },
    },
  );
  const job = await Email.findOneAndUpdate(
    { mode: channel.mode, status: "queued", nextAt: { $lte: now } },
    {
      $set: {
        status: "sending",
        lease,
        leaseUntil: new Date(now.getTime() + 180000),
      },
      $inc: { attempts: 1 },
    },
    { sort: { nextAt: 1, _id: 1 }, returnDocument: "after" },
  );
  if (!job) return false;
  const claim = { _id: job._id, lease, status: "sending" };
  const clear = { lease: 1, leaseUntil: 1 };
  const attempt = job.attempts!;
  try {
    const msg = renderEmail({
      title: job.title!,
      summary: job.summary!,
      at: job.occurredAt!,
      brand: await companyBrand(),
    });
    if (channel.mode === "smtp") {
      const permitted = job.partnerRecipient
        ? job.event.startsWith("partner.") &&
          (await User.exists({
            _id: job.partnerRecipient,
            email: job.recipient,
            role: { $in: ["on_role_agent", "off_role_agent"] },
          }))
        : (job.event.startsWith("admin.")
            ? await adminRecipients(channel.recipients)
            : channel.recipients
          ).includes(job.recipient);
      if (!permitted) throw Object.assign(Error(), { code: "REMOVED" });
      await channel.deliver({
        ...msg,
        to: job.recipient,
        messageId: "<" + job.key + "@notifications.wahano.in>",
      });
    }
  } catch (err) {
    const e = err as { code?: string; responseCode?: number; command?: string };
    const uncertain = e.command === "DATA" && !e.responseCode;
    const permanent =
      uncertain ||
      e.code === "REMOVED" ||
      e.code === "EAUTH" ||
      (e.responseCode ?? 0) >= 500;
    const retry = !permanent && attempt < limit;
    const errorCode = uncertain
      ? "DELIVERY_UNKNOWN"
      : e.code === "REMOVED"
        ? "RECIPIENT_REMOVED"
        : e.code === "EAUTH"
          ? "AUTH"
          : Number.isInteger(e.responseCode)
            ? "SMTP_" + e.responseCode
            : "TRANSPORT";
    await Email.updateOne(claim, {
      $set: {
        status: retry ? "queued" : "failed",
        errorCode,
        ...(retry
          ? { nextAt: new Date(now.getTime() + 60000 * 2 ** (attempt - 1)) }
          : {}),
      },
      $unset: clear,
      $push: { history: { at: now, result: errorCode } },
    });
    return true;
  }
  const status = channel.mode === "simulate" ? "simulated" : "sent";
  await Email.updateOne(claim, {
    $set: { status, ...(status === "sent" ? { sentAt: new Date() } : {}) },
    $unset: { ...clear, errorCode: 1, nextAt: 1 },
    $push: { history: { at: now, result: status } },
  });
  return true;
}
