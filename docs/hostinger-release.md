# WAHANO testing release for wahano.com

This release prepares a single Express process serving the API and the built website. A GitHub merge does not configure hPanel. Keep wahano.in and its database unchanged.

## Before switching repositories

1. Record the existing wahano.com repository, branch, commit, build options, environment and cron configuration privately for rollback. Back up the Atlas database separately and verify the restore on a disposable copy. Verify educationCategorySettings, company and business rules are already saved before deploying.
2. Use a dedicated test Atlas database with credentials scoped to that database. Use an isolated, sanitized copy for historical tests. A different name alone does not isolate credentials. Restrict Atlas network access to the necessary hosting egress addresses. Do not use the live URI, demo seed, live customer email addresses, payment keys or Lawyered credentials.
3. Run npm run audit:history with WAHANO_AUDIT_URI and WAHANO_AUDIT_DB supplied securely, using a read-only database account. The script reads aggregate counts only. Review absent collections and missing fields before startup. Missing original plan costs can have separate recorded adjustments. Free purchases can lack a gateway ID. Reconcile actual order counts, totals, discounts, wallet balances, commissions and available cost evidence against the previous reports. Never infer historical costs from current pricing.
4. Startup can create indexes, missing default services and baseline rules. First category read can import legacy labels. Run on the test copy first. No automatic historical payment or order rewrite is included.

## hPanel setup after deployment approval

- Select UMID-Infotech/wahanoApp at the verified main commit for wahano.com only. Review automatic deployment settings first.
- Use Node 22.12+ in the 22.x series, npm, repository root and entry server/dist/server.js. Use build:hostinger as the npm script for a clean build including dev dependencies. If hPanel already installs locked dependencies including dev dependencies, build:deploy compiles both parts without reinstalling. Build .output and server/dist from the checkout using npm run build:hostinger or npm run build:deploy; do not copy old bundles. Preserve the freshly built output alongside runtime dependencies. Do not run a separate frontend server.
- The web client uses relative /api URLs even if VITE_API_URL is set. Remove this obsolete variable. Run build:deploy when changing frontend code. A backend-only build or restart cannot update old JavaScript. Verify the browser request URL matches the site origin after publishing. Use the host-assigned PORT. Restart after runtime changes.
- Set NODE_ENV=production, CLIENT_URL=https://wahano.com, WAHANO_APP_URL=https://wahano.com and a dedicated random JWT_SECRET of at least 32 characters. Set MONGODB_URI with an explicit database path and matching WAHANO_DB_NAME. Use WAHANO_JOBS_MODE=off and WAHANO_EMAIL_ENABLED=false for the first smoke test. Keep WAHANO_ALLOW_LOCAL_PASSWORD_RESET_EMAIL unset.
- Use test values only when enabling IMAGEKIT_PRIVATE_KEY, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, LAWYERED_BASE_URL with HTTPS, LAWYERED_CLIENT_ID, LAWYERED_CLIENT_SECRET and approved LAWYERED_PLAN_MAP or LAWYERED_DEFAULT_PLAN_ID. Verify test plan mapping before checkout. Disabling scheduled work does not block immediate payment or integration calls.
- SMTP requires WAHANO_EMAIL_ENABLED=true, SMTP_HOST, SMTP_PORT (587 or 465), SMTP_USER, SMTP_PASSWORD, SMTP_FROM and WAHANO_ADMIN_EMAILS. Use a sandbox mailbox and sanitized user emails. Reset links are sent immediately to the eligible account's registered email. Never expose secrets in public variables or logs.
- After approval verify GET /api/health, /api/education/categories, /wahano/login, role login pages, session cookies over HTTPS, admin permissions and logout. Verify assets, page refreshes, persisted category edits after redeploy, server logs, process usage, memory peaks and build time. Health alone does not verify database or external integrations.

## Scheduled jobs

Set WAHANO_JOBS_MODE=cron and restart. Confirm Node cron runs from the project root with the same private environment. Schedule only configured integrations. Use one command per job.

| Command                           | Suggested schedule |
| --------------------------------- | ------------------ |
| node server/dist/jobs.js email    | Every 5 minutes    |
| node server/dist/jobs.js renewals | Hourly             |
| node server/dist/jobs.js lawyered | Every 10 minutes   |

Check host schedule availability and resource limits. Stagger starts where possible. Each task uses a separate database lock. A crashed task may leave its lock for 31 minutes. The email runner processes up to 20 messages per run. Monitor queue age and failures. Verify renewals on test records and retry behaviour with a sandbox provider. Do not run scheduled jobs alongside inline timers. Inline mode keeps legacy timers only while the process is running.

## Rollback

Pause cron, disable external integrations, restore the prior wahano.com repository, build options and matching private environment, then redeploy the recorded revision. Verify health, login and order totals. A code rollback does not revert database writes. Preserve new records for reconciliation and never restore over a live database without separate approval.
