// wahano-insurance/server/seed/registerTestSubscriber.ts
//
// Diagnostic script (NOT run by server.ts). Registers ONE test subscriber on Lawyered exactly the
// way the website does (login -> Register Subscriber) and prints Lawyered's full raw answer.
// Use it to find out why drivers do not show on the Lawyered "Users" page. Run from the project root:
//
//   npx tsx server/seed/registerTestSubscriber.ts
//
// Optional: change what is sent, to find which value makes the difference
//   --first "Harman"  --last "Singh"  --plan 4
//   --phone 9123456789  --email someone@example.com
// By default a new random phone and email are used each time, so it never clashes.
//
// It creates a real (staging) subscriber on Lawyered. Use it only on staging.
import { env } from "../config/env.js";

const arg = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);

  return index >= 0 ? process.argv[index + 1] : undefined;
};

const randomDigits = (length: number): string =>
  Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");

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

  const firstName = arg("first") ?? "Wahano";
  const lastName = arg("last") ?? "Tester";

  const payload = {
    firstName,
    lastName,
    phone: arg("phone") ?? `9${randomDigits(9)}`,
    email: arg("email") ?? `wahano.test.${Date.now()}@example.com`,
    businessName: `${firstName} ${lastName}`.trim(),
    businessType: "individual",
    planId: Number(
      arg("plan") ??
        Object.values(env.LAWYERED_PLAN_MAP)[0] ??
        env.LAWYERED_DEFAULT_PLAN_ID ??
        4,
    ),
  };

  const loginResponse = await fetch(
    `${env.LAWYERED_BASE_URL}/vendor-portal/vendors/auth/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: env.LAWYERED_CLIENT_ID,
        clientSecret: env.LAWYERED_CLIENT_SECRET,
      }),
      signal: AbortSignal.timeout(15_000),
    },
  );

  const login = (await loginResponse.json()) as {
    data?: { accessToken?: string; vendorId?: string; scopes?: string[] };
  };

  if (!login.data?.accessToken) {
    console.error("Login failed:", JSON.stringify(login));
    process.exit(1);
  }

  console.log(
    `Logged in as vendorId ${login.data.vendorId}, scopes: ${(login.data.scopes ?? []).join(", ")}\n`,
  );
  console.log("Sending:", JSON.stringify(payload, null, 2), "\n");

  const response = await fetch(
    `${env.LAWYERED_BASE_URL}/vendor-portal/vendors/subscribers`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-portal": "VENDOR_PORTAL",
        Authorization: `Bearer ${login.data.accessToken}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    },
  );

  console.log(`Lawyered answered ${response.status}:`);
  console.log(await response.text());
  console.log(
    "\nNow open stg-admin.lawyered.in/vendor/users, click Refresh, and search for the phone or email above.",
  );
};

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Failed: ${(error as Error).message}`);
    process.exit(1);
  });
