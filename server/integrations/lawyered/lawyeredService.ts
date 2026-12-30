import { mappedProduct } from "./planMapping.js";
//
// Lawyered platform integration (REST API, no extra npm package needed).
// After a driver has paid, the driver is registered there as a "subscriber":
//
//   POST {LAWYERED_BASE_URL}/vendor-portal/vendors/subscribers      (scope: subscriber:create)
//   body: { firstName, lastName, phone, email, businessName, businessType, planId }
//
// Login: POST /vendor-portal/vendors/auth/token { clientId, clientSecret } gives an accessToken
// (valid 1 hour) that is sent as "Authorization: Bearer <token>".
// The client id / secret come from the server .env only — they never go to the browser.
// The result is saved on the application (`application.lawyered`), so every driver can be
// checked in the database and a failed one is retried automatically (see retryLawyeredSyncs below)
// or on demand by an admin (POST /api/admin/lawyered/retry).
import { alertAdmin, safar } from "../../modules/notifications/business.js";
import type { QueryFilter, Types } from "mongoose";

import { env } from "../../config/env.js";
import SafarSurakshaApplication, {
  type ISafarSurakshaApplication,
  type SafarSurakshaApplicationDocument,
} from "../../modules/safar-suraksha/SafarSurakshaApplication.js";

const REQUEST_TIMEOUT_MS = 15_000;

// An "in_progress" sync older than this is assumed to have crashed and may be picked up again
const STALE_IN_PROGRESS_MS = 5 * 60 * 1000;

// "Skipped" reasons are not errors: they are saved so the team can see why nothing was sent
const NOT_CONFIGURED_REASON =
  "Lawyered is not configured (LAWYERED_BASE_URL / LAWYERED_CLIENT_ID / LAWYERED_CLIENT_SECRET).";

export const isLawyeredConfigured = (): boolean =>
  Boolean(
    env.LAWYERED_BASE_URL &&
    env.LAWYERED_CLIENT_ID &&
    env.LAWYERED_CLIENT_SECRET,
  );
export const resolveLawyeredPlanId = (slug: string, saved?: number) =>
  mappedProduct(slug, saved, env.LAWYERED_PLAN_MAP);
// What the server currently sees of the Lawyered settings (never includes the secret itself).
// Shown by GET /api/admin/lawyered and printed to the log at start-up.
export interface LawyeredConfigStatus {
  configured: boolean;
  missing: string[];
  baseUrl: string;
  planMap: Record<string, number>;
  defaultPlanId: number | null;
  fallbackPlanId: null;
}

export const getLawyeredConfigStatus = (): LawyeredConfigStatus => {
  const missing: string[] = [];

  if (!env.LAWYERED_BASE_URL) missing.push("LAWYERED_BASE_URL");
  if (!env.LAWYERED_CLIENT_ID) missing.push("LAWYERED_CLIENT_ID");
  if (!env.LAWYERED_CLIENT_SECRET) missing.push("LAWYERED_CLIENT_SECRET");

  return {
    configured: missing.length === 0,
    missing,
    baseUrl: env.LAWYERED_BASE_URL,
    planMap: env.LAWYERED_PLAN_MAP,
    defaultPlanId: null,
    fallbackPlanId: null,
  };
};

// "Rahul Kumar Sharma" -> { firstName: "Rahul", lastName: "Kumar Sharma" }
// A one-word name has no last name, so "-" is sent (the API asks for both fields).
const splitName = (
  fullName: string,
): { firstName: string; lastName: string } => {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] ?? fullName.trim(),
    lastName: parts.slice(1).join(" ") || "-",
  };
};

export interface SubscriberPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  businessName: string;
  businessType: string;
  planId: number;
}

// The exact body sent to Register Subscriber for a driver (also used by maintenance/checkDriverOnLawyered.ts).
// The website form collects exactly these fields (firstName, lastName, phone, email, businessName,
// businessType); planId comes from the chosen plan. Applications made BEFORE the form had these
// fields only have a single "name" (and no business name), so they are filled in the old way:
// name split into first / last, the driver's name as business name, type "individual".
export const buildSubscriberPayload = (
  driver: {
    name: string;
    email: string;
    phone: string;
    firstName?: string;
    lastName?: string;
    businessName?: string;
    businessType?: string;
  },
  planId: number,
): SubscriberPayload => {
  const fallback = splitName(driver.name);

  return {
    firstName: driver.firstName?.trim() || fallback.firstName,
    lastName: driver.lastName?.trim() || fallback.lastName,
    phone: driver.phone,
    email: driver.email,
    businessName: driver.businessName?.trim() || driver.name,
    businessType: driver.businessType?.trim() || "individual",
    planId,
  };
};

interface LawyeredRegisterResponse {
  status?: string;
  message?: string;
  data?: {
    userId?: string | number;
    planId?: string | number;
    hasSubscription?: boolean;
    activatedAt?: string;
    expiresAt?: string;
    chargedAmount?: number;
  };
}

class LawyeredError extends Error {}

interface LawyeredTokenResponse {
  status?: string;
  message?: string;
  data?: { accessToken?: string; expiresIn?: number };
}

// The access token lasts 1 hour. It is kept in memory and a new one is asked for a minute
// before it ends, so most orders do not need an extra request.
const TOKEN_REFRESH_MARGIN_MS = 60_000;

let cachedToken: { value: string; expiresAt: number } | null = null;
let tokenRequest: Promise<string> | null = null;

// fetch() with a timeout; network problems become a readable LawyeredError
const lawyeredFetch = async (
  path: string,
  init: RequestInit,
): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    return await fetch(`${env.LAWYERED_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });
  } catch (error) {
    const timedOut = (error as { name?: string }).name === "AbortError";

    throw new LawyeredError(
      timedOut
        ? "Lawyered did not respond in time."
        : "Could not reach Lawyered.",
    );
  } finally {
    clearTimeout(timer);
  }
};

const readJson = async <T>(
  response: Response,
): Promise<{ body: T | null; rawText: string }> => {
  const rawText = await response.text().catch(() => "");

  try {
    return { body: JSON.parse(rawText) as T, rawText };
  } catch {
    return { body: null, rawText };
  }
};

// POST /vendor-portal/vendors/auth/token  { clientId, clientSecret }  ->  data.accessToken
const requestAccessToken = async (): Promise<string> => {
  const response = await lawyeredFetch("/vendor-portal/vendors/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clientId: env.LAWYERED_CLIENT_ID,
      clientSecret: env.LAWYERED_CLIENT_SECRET,
    }),
  });

  const { body, rawText } = await readJson<LawyeredTokenResponse>(response);
  const accessToken = body?.data?.accessToken;

  if (!response.ok || body?.status !== "success" || !accessToken) {
    throw new LawyeredError(
      `Lawyered login failed (${response.status}): ${body?.message ?? (rawText.slice(0, 300) || "no message")}`,
    );
  }

  const expiresInMs = (Number(body.data?.expiresIn) || 3600) * 1000;

  cachedToken = { value: accessToken, expiresAt: Date.now() + expiresInMs };

  return accessToken;
};

// Returns a valid token: the saved one, or a new one. Two orders at the same moment share one login.
const getAccessToken = async (forceNew = false): Promise<string> => {
  if (
    !forceNew &&
    cachedToken &&
    Date.now() < cachedToken.expiresAt - TOKEN_REFRESH_MARGIN_MS
  ) {
    return cachedToken.value;
  }

  tokenRequest ??= requestAccessToken().finally(() => {
    tokenRequest = null;
  });

  return tokenRequest;
};

const registerSubscriber = async (
  payload: SubscriberPayload,
  isRetry = false,
): Promise<{
  userId: string;
  planId: number | null;
  hasSubscription: boolean | null;
  activatedAt?: Date;
  expiresAt?: Date;
  chargedAmount: number | null;
}> => {
  const token = await getAccessToken(isRetry);

  const response = await lawyeredFetch("/vendor-portal/vendors/subscribers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-portal": "VENDOR_PORTAL",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  // The saved token was refused (expired / revoked): log in again and try once more
  if (response.status === 401 && !isRetry) {
    cachedToken = null;
    return registerSubscriber(payload, true);
  }

  const { body, rawText } = await readJson<LawyeredRegisterResponse>(response);

  if (!response.ok || body?.status !== "success") {
    // Keep the start of Lawyered's own answer so the real reason is visible in the database / logs
    throw new LawyeredError(
      `Lawyered returned ${response.status}: ${body?.message ?? (rawText.slice(0, 300) || "no message")}`,
    );
  }

  const userId = body.data?.userId;

  if (userId === undefined || userId === null || String(userId) === "") {
    throw new LawyeredError(
      "Lawyered accepted the request but returned no userId.",
    );
  }

  const planId = Number(body.data?.planId);

  const timestamp = (v: unknown) =>
    typeof v === "string" &&
    /^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d\d:\d\d)$/.test(v) &&
    Number.isFinite(Date.parse(v))
      ? new Date(v)
      : undefined;
  return {
    activatedAt: timestamp(body.data?.activatedAt),
    expiresAt: timestamp(body.data?.expiresAt),
    userId: String(userId),
    planId: Number.isFinite(planId) ? planId : null,
    hasSubscription:
      typeof body.data?.hasSubscription === "boolean"
        ? body.data.hasSubscription
        : null,
    chargedAmount: body.data?.chargedAmount ?? null,
  };
};

export type LawyeredSyncResult = "synced" | "failed" | "skipped" | "ignored";

// Registers the driver of one application on Lawyered and saves the outcome on the application.
// - Safe to call twice: an already synced application is never sent again, and two calls at the
//   same moment cannot both send (the application is claimed atomically first).
// - Never throws for a Lawyered problem; it returns "failed" and keeps the reason on the
//   application. It only throws if the database itself fails.
export const syncApplicationToLawyered = async (
  applicationId: Types.ObjectId,
  failedOnly = false,
): Promise<LawyeredSyncResult> => {
  // Claim the application: not synced yet, and not being synced right now
  const claimed: SafarSurakshaApplicationDocument | null =
    await SafarSurakshaApplication.findOneAndUpdate(
      {
        _id: applicationId,
        status: "confirmed",
        "lawyered.status": failedOnly ? "failed" : { $ne: "synced" },
        $or: [
          { "lawyered.status": { $ne: "in_progress" } },
          {
            "lawyered.lastAttemptAt": {
              $lt: new Date(Date.now() - STALE_IN_PROGRESS_MS),
            },
          },
        ],
      },
      {
        $set: {
          "lawyered.status": "in_progress",
          "lawyered.lastAttemptAt": new Date(),
        },
        $inc: { "lawyered.attempts": 1 },
      },
      { new: true },
    );

  if (!claimed) return "ignored"; // already synced, or another request is handling it

  const finish = async (set: Record<string, unknown>): Promise<void> => {
    await SafarSurakshaApplication.updateOne(
      {
        _id: claimed._id,
        "lawyered.status": "in_progress",
        "lawyered.lastAttemptAt": claimed.lawyered.lastAttemptAt,
      },
      { $set: set },
    );
  };

  if (!isLawyeredConfigured()) {
    await finish({
      "lawyered.status": "skipped",
      "lawyered.error": NOT_CONFIGURED_REASON,
    });
    console.warn(
      `Lawyered sync skipped (${claimed.applicationNumber}): not configured.`,
    );
    return "skipped";
  }

  const planId = resolveLawyeredPlanId(
    claimed.plan.slug,
    claimed.plan.providerPlanId,
  );
  if (!planId) {
    await finish({
      "lawyered.status": "failed",
      "lawyered.error":
        "Missing historical product mapping. Reconcile with the original order.",
    });
    return "failed";
  }

  try {
    const result = await registerSubscriber(
      buildSubscriberPayload(claimed.driver, planId),
    );

    // A registration alone does not confirm coverage. Ignore mismatched plans.
    const matches = result.planId != null && result.planId === planId;
    const validDates =
      !result.activatedAt ||
      !result.expiresAt ||
      result.expiresAt > result.activatedAt;
    await finish({
      ...(matches && validDates && typeof result.hasSubscription === "boolean"
        ? { "lawyered.hasSubscription": result.hasSubscription }
        : {}),
      ...(matches && validDates && result.activatedAt
        ? { activatedAt: result.activatedAt }
        : {}),
      ...(matches && validDates && result.expiresAt
        ? { expiresAt: result.expiresAt }
        : {}),
      "lawyered.status": "synced",
      "lawyered.userId": result.userId,
      "lawyered.planId": result.planId,
      "lawyered.syncedAt": new Date(),
      "lawyered.error": !matches
        ? "Provider plan unconfirmed. Reconcile before any resubmission."
        : !validDates
          ? "Invalid coverage dates."
          : "",
    });

    if (
      matches &&
      validDates &&
      result.hasSubscription !== false &&
      (result.hasSubscription === true || result.activatedAt) &&
      (!result.activatedAt || result.activatedAt <= new Date()) &&
      (!result.expiresAt || result.expiresAt > new Date())
    )
      await alertAdmin(
        "coverage.activated",
        claimed.applicationNumber,
        "Coverage activated",
        "Purchases · " + claimed.applicationNumber,
        safar,
      ).catch(() =>
        console.error(
          "Activation notification failed",
          claimed.applicationNumber,
        ),
      );
    console.log(
      `Lawyered sync done (${claimed.applicationNumber}): userId ${result.userId}, planId ${result.planId ?? planId}, hasSubscription ${result.hasSubscription}, chargedAmount ${result.chargedAmount}.`,
    );

    return "synced";
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error.";

    await finish({
      "lawyered.status": "failed",
      "lawyered.error": message.slice(0, 500),
    });
    console.error(
      `Lawyered sync failed (${claimed.applicationNumber}): ${message}`,
    );

    return "failed";
  }
};

// Logs in to Lawyered only (nothing is created there). Used by GET /api/admin/lawyered?check=login
// to prove that the client id / secret / base URL on the server are right.
export const checkLawyeredLogin = async (): Promise<{
  ok: boolean;
  message: string;
}> => {
  if (!isLawyeredConfigured()) {
    return { ok: false, message: NOT_CONFIGURED_REASON };
  }

  try {
    await getAccessToken(true);

    return { ok: true, message: "Login to Lawyered works." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unknown error.",
    };
  }
};

// ---------------------------------------------------------------------------------------------
// Retry of drivers that were not sent (or not accepted) the first time
// ---------------------------------------------------------------------------------------------
// The server host gives no shell, so the old CLI script (maintenance/retryLawyeredSync.ts) cannot be
// run there. The same retry now runs inside the server:
//   - automatically: 30 seconds after start-up and then every 10 minutes (see below)
//   - on demand:     POST /api/admin/lawyered/retry   (admin only)
// A driver that is already "synced" is never sent twice (syncApplicationToLawyered claims it).

const AUTO_RETRY_FIRST_RUN_MS = 30_000;
const AUTO_RETRY_INTERVAL_MS = 10 * 60 * 1000;
const AUTO_RETRY_MAX_ATTEMPTS = 10; // after this many tries only a manual retry sends it again
const AUTO_RETRY_MIN_GAP_MS = 10 * 60 * 1000; // wait between two tries of the same driver
const AUTO_RETRY_MIN_AGE_MS = 2 * 60 * 1000; // a brand-new order is left to its own sync first
const AUTO_RETRY_BATCH = 20;
const MANUAL_RETRY_BATCH = 25;

export interface LawyeredRetryDetail {
  applicationNumber: string;
  result: LawyeredSyncResult;
  error: string;
}

export interface LawyeredRetryResult {
  found: number;
  synced: number;
  failed: number;
  skipped: number;
  ignored: number;
  details: LawyeredRetryDetail[];
}

export const retryLawyeredSyncs = async (options: {
  automatic: boolean;
  limit?: number;
}): Promise<LawyeredRetryResult> => {
  const now = Date.now();

  const filter: QueryFilter<ISafarSurakshaApplication> = {
    status: "confirmed",
    $and: [
      {
        $or: [
          { "lawyered.status": { $in: ["failed", "skipped", "pending"] } },
          {
            "lawyered.status": "in_progress",
            "lawyered.lastAttemptAt": {
              $lt: new Date(now - STALE_IN_PROGRESS_MS),
            },
          },
        ],
      },
      ...(options.automatic
        ? [
            { "lawyered.attempts": { $lt: AUTO_RETRY_MAX_ATTEMPTS } },
            { createdAt: { $lt: new Date(now - AUTO_RETRY_MIN_AGE_MS) } },
            {
              $or: [
                { "lawyered.lastAttemptAt": null },
                {
                  "lawyered.lastAttemptAt": {
                    $lt: new Date(now - AUTO_RETRY_MIN_GAP_MS),
                  },
                },
              ],
            },
          ]
        : []),
    ],
  };

  const limit =
    options.limit ??
    (options.automatic ? AUTO_RETRY_BATCH : MANUAL_RETRY_BATCH);

  const applications = await SafarSurakshaApplication.find(filter)
    .sort({ createdAt: 1 })
    .limit(limit);

  const outcome: LawyeredRetryResult = {
    found: applications.length,
    synced: 0,
    failed: 0,
    skipped: 0,
    ignored: 0,
    details: [],
  };

  for (const application of applications) {
    const result = await syncApplicationToLawyered(application._id);

    outcome[result] += 1;

    // Read back the reason that was saved, so the caller can see WHY a driver was not accepted
    const saved =
      result === "synced"
        ? null
        : await SafarSurakshaApplication.findById(application._id)
            .select("lawyered.error")
            .lean();

    outcome.details.push({
      applicationNumber: application.applicationNumber,
      result,
      error: saved?.lawyered?.error ?? "",
    });
  }

  return outcome;
};

let retryWorkerStarted = false;
let retryRunning = false;

// Called once from server.ts after the server is listening.
export const startLawyeredRetryWorker = (): void => {
  const config = getLawyeredConfigStatus();

  if (!config.configured) {
    console.warn(
      `[lawyered] NOT configured - missing: ${config.missing.join(", ")}. ` +
        "Drivers are NOT sent to Lawyered until these are set in the server's environment " +
        "variables and the app is restarted.",
    );
    return;
  }

  console.log(
    `[lawyered] configured. Base URL: ${config.baseUrl}. Plan map: ${JSON.stringify(config.planMap)}. ` +
      `Default plan: ${config.defaultPlanId ?? "none"}. Fallback plan: ${config.fallbackPlanId}.`,
  );

  if (retryWorkerStarted) return;
  retryWorkerStarted = true;

  const run = async (): Promise<void> => {
    if (retryRunning) return;
    retryRunning = true;

    try {
      const result = await retryLawyeredSyncs({ automatic: true });

      if (result.found > 0) {
        console.log(
          `[lawyered] Auto-retry: ${result.found} found, ${result.synced} synced, ${result.failed} failed, ${result.skipped} skipped, ${result.ignored} ignored.`,
        );
      }
    } catch (error) {
      console.error("[lawyered] Auto-retry error:", error);
    } finally {
      retryRunning = false;
    }
  };

  setTimeout(() => void run(), AUTO_RETRY_FIRST_RUN_MS).unref();
  setInterval(() => void run(), AUTO_RETRY_INTERVAL_MS).unref();
};
