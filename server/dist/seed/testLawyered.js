// wahano-insurance/server/seed/testLawyered.ts
//
// Diagnostic script: checks that the Lawyered keys in .env work. It is NOT run by server.ts.
// Run it from the project root:
//
//   npx tsx server/seed/testLawyered.ts
//
// It sends an EMPTY request to Register Subscriber with several ways of passing the client id /
// secret. An empty request can never create a subscriber, so nothing is registered:
//   401 / 403            -> Lawyered did not accept the keys sent that way
//   400 / 422 (or other) -> the keys WERE accepted (the empty body was rejected, which is expected)
// The way that is accepted is the one to use (see LAWYERED_CLIENT_ID_HEADER in .env).
import { env } from "../config/env.js";
const url = `${env.LAWYERED_BASE_URL}/vendor-portal/vendors/subscribers`;
const id = env.LAWYERED_CLIENT_ID;
const secret = env.LAWYERED_CLIENT_SECRET;
const basic = Buffer.from(`${id}:${secret}`).toString("base64");
const attempts = [
    {
        label: "x-client-id + x-client-secret",
        headers: { "x-client-id": id, "x-client-secret": secret },
    },
    {
        label: "client-id + client-secret",
        headers: { "client-id": id, "client-secret": secret },
    },
    {
        label: "x-api-key + x-api-secret",
        headers: { "x-api-key": id, "x-api-secret": secret },
    },
    {
        label: "Authorization: Basic id:secret",
        headers: { Authorization: `Basic ${basic}` },
    },
    {
        label: "Authorization: Bearer secret",
        headers: { Authorization: `Bearer ${secret}` },
    },
    { label: "No keys at all (for comparison)", headers: {} },
];
const run = async () => {
    if (!env.LAWYERED_BASE_URL || !id || !secret) {
        console.error("LAWYERED_BASE_URL / LAWYERED_CLIENT_ID / LAWYERED_CLIENT_SECRET are not set in .env");
        process.exit(1);
    }
    console.log(`POST ${url}\n`);
    for (const attempt of attempts) {
        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-portal": "VENDOR_PORTAL",
                    ...attempt.headers,
                },
                body: "{}",
                signal: AbortSignal.timeout(15_000),
            });
            const text = (await response.text()).replace(/\s+/g, " ").slice(0, 250);
            console.log(`[${response.status}] ${attempt.label}\n      ${text}\n`);
        }
        catch (error) {
            console.log(`[ERROR] ${attempt.label}\n      ${error.message}\n`);
        }
    }
    process.exit(0);
};
void run();
//# sourceMappingURL=testLawyered.js.map