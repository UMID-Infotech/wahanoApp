// wahano-insurance/server/seed/listLawyeredPlans.ts
//
// Helper script (NOT run by server.ts). Logs in to Lawyered with the keys in .env and prints
//   1. the subscription plans available to your account (use one of these ids in LAWYERED_PLAN_MAP)
//   2. your account's scopes (registering drivers needs "subscriber:create", listing plans "plans:read")
// Run from the project root:
//
//   npx tsx server/seed/listLawyeredPlans.ts
//
// It only reads data; nothing is created on Lawyered.
import { env } from "../config/env.js";

interface Envelope<T> {
  status?: string;
  message?: string;
  data?: T;
}

const call = async <T>(
  path: string,
  init: RequestInit,
): Promise<Envelope<T>> => {
  const response = await fetch(`${env.LAWYERED_BASE_URL}${path}`, {
    ...init,
    signal: AbortSignal.timeout(15_000),
  });

  const text = await response.text();

  let body: Envelope<T>;

  try {
    body = JSON.parse(text) as Envelope<T>;
  } catch {
    throw new Error(
      `${path} returned ${response.status}: ${text.slice(0, 300)}`,
    );
  }

  if (!response.ok || body.status !== "success") {
    throw new Error(
      `${path} returned ${response.status}: ${text.slice(0, 400)}`,
    );
  }

  return body;
};

const run = async (): Promise<void> => {
  if (
    !env.LAWYERED_BASE_URL ||
    !env.LAWYERED_CLIENT_ID ||
    !env.LAWYERED_CLIENT_SECRET
  ) {
    console.error(
      "LAWYERED_BASE_URL / LAWYERED_CLIENT_ID / LAWYERED_CLIENT_SECRET are not set in .env",
    );
    process.exit(1);
  }

  const login = await call<{ accessToken: string }>(
    "/vendor-portal/vendors/auth/token",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: env.LAWYERED_CLIENT_ID,
        clientSecret: env.LAWYERED_CLIENT_SECRET,
      }),
    },
  );

  const headers = {
    "x-portal": "VENDOR_PORTAL",
    Authorization: `Bearer ${login.data?.accessToken ?? ""}`,
  };

  console.log("Login OK.\n");

  try {
    const me = await call<{ name?: string; scopes?: string[] }>(
      "/vendor-portal/vendors/me",
      {
        method: "GET",
        headers,
      },
    );

    const scopes = me.data?.scopes ?? [];

    console.log(`Account: ${me.data?.name ?? "?"}`);
    console.log(`Scopes : ${scopes.join(", ") || "(none)"}`);
    console.log(
      `subscriber:create -> ${scopes.includes("subscriber:create") ? "YES" : "MISSING (ask Lawyered to enable it)"}`,
    );
    console.log(
      `plans:read        -> ${scopes.includes("plans:read") ? "YES" : "MISSING"}\n`,
    );
  } catch (error) {
    console.log(
      `Could not read account profile: ${(error as Error).message}\n`,
    );
  }

  try {
    const plans = await call<
      {
        id: string | number;
        refId?: string;
        name?: string;
        price?: number;
        billingCycle?: string;
        tenureMonths?: number;
        maxVehicles?: number;
      }[]
    >("/vendor-portal/vendors/plans", { method: "GET", headers });

    const list = plans.data ?? [];

    if (list.length === 0) {
      console.log(
        "No plans are available for this account. Ask Lawyered to enable a plan for you.",
      );
      return;
    }

    console.log("Available plans (use the id in LAWYERED_PLAN_MAP):");

    for (const plan of list) {
      console.log(
        `  id ${plan.id} | ${plan.name ?? "-"} | refId ${plan.refId ?? "-"} | ₹${plan.price ?? "-"} / ${plan.billingCycle ?? "-"} | tenure ${plan.tenureMonths ?? "-"} month(s) | max vehicles ${plan.maxVehicles ?? "-"}`,
      );
    }
  } catch (error) {
    console.log(`Could not list plans: ${(error as Error).message}`);
  }
};

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Failed: ${(error as Error).message}`);
    process.exit(1);
  });
