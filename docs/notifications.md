# Phase 4.5 · WAHANO notifications

The API starts the worker automatically. Use Node 24 and install dependencies with `npm ci`. A running API process is needed to drain the queue.

## Modes

- `npm run dev:demo` records simulated email attempts in the local wahano_demo database. It ignores SMTP credentials and uses admin@example.test.
- `npm run dev:all` disables email delivery. Production delivery is disabled by default as well.
- For a production rollout, configure server-only settings in the hosting panel. Use a verified sender and approved recipients. Restart the API after changes.

```dotenv
WAHANO_EMAIL_ENABLED=false
WAHANO_ADMIN_EMAILS=admin@example.test,operations@example.test
SMTP_HOST=smtp.example.test
SMTP_PORT=587
SMTP_USER=replace-in-hosting-panel
SMTP_PASSWORD=replace-in-hosting-panel
SMTP_FROM=notifications@example.test
```

Set WAHANO_EMAIL_ENABLED to true only after replacing the examples. Port 587 requires STARTTLS. Port 465 uses TLS on connection. Invalid or incomplete settings leave delivery disabled. Disabled periods do not create new email jobs. Enabling delivery resumes existing SMTP jobs for recipients still configured.

## Verify without sending email

Run `npm run dev:demo`. In Admin → Users → Mobile access, save a test rule for a fictitious number. Within a few seconds inspect wahano_demo → emaillogs in MongoDB Compass, sorting by createdAt descending. Filter by `{"event":"admin.numbers.blacklist","status":"simulated"}` for a blacklist event. Avoid reseeding an existing demo database. With local MongoDB available, run `node --import tsx --test tests/notifications.integration.mjs` for isolated checks.

## Event and delivery behavior

Phase 4.5 wires successful admin writes handled by recordChanges. Direct database edits, existing activity records, failed requests and data imports do not generate emails. The pending flag is written with the admin activity record. The business write and activity record are separate operations. If activity logging fails, the business operation can still succeed and the failure is logged.

The worker polls every five seconds. It converts a pending activity into one job per recipient and clears the flag after queuing. The email contains an action, IST time and activity ID. Credentials, personal details and before/after snapshots are excluded. Future modules should call dispatch with a stable business key, event name, title, summary and timestamp, following the same pending-event pattern. For payments, use the verified payment identifier. Never use a per-request timestamp as the deduplication key. Future push handlers belong at dispatch.

Use emaillogs to inspect queued, sending, simulated, sent and failed records. Sent means the SMTP relay accepted the message. Each job records a bounded attempt history. Transient errors retry after 1, 2, 4 and 8 minutes. Permanent errors stop immediately. A lost worker lease or uncertain SMTP handoff is marked DELIVERY_UNKNOWN for review before any manual resend. SMTP cannot guarantee exactly-once inbox delivery.

Recipient controls, manual resend UI, weekly reports and channel integrations remain for later phases. Website purchases and other non-admin events are connected when their modules are implemented.

## MOBILE-17 · Driver inbox and optional device delivery

Driver alerts use the existing Notification model independently of email mode. Complaint status updates and payment requests retain their original writers. The driver job reads committed complaint registrations, payment outcomes, ledger entries, service activations, review renewals, upcoming expiry dates, verification changes, exhausted trial grants and visible reviews. It only uses linked driver records. Failed checkout attempts are distinct from confirmed payments.

Inline mode runs on startup and then every minute. Cron mode has a separate inbox task in server/jobs.ts. A future release using cron must schedule that task explicitly. The job records a high-water mark in wahanoJobLocks and rechecks the previous minute. The first pass includes the last minute and current expiry window. It does not import the full business history. Stable event IDs preserve existing read times. The job observes the latest committed state and may coalesce intermediate changes between scans.

Push delivery defaults off. After separate release approval, an Android or iOS native build needs the matching Expo project and FCM or APNs credentials. WAHANO_DRIVER_PUSH controls opt-in enrollment and sending on the server. EXPO_ACCESS_TOKEN is server-only for projects using Expo push access security. Keep both out of the app. No credentials are included in this repository change.

DriverPushDevice stores opt-in tokens scoped to the authenticated user and session, with expiry. A generic alert opens the inbox and carries no payment, complaint or passenger data. The sender groups new unread items per device and retries transport failures on a later cycle. An Expo ticket confirms submission only. Delivery receipt polling and physical foreground, background and cold-start verification remain pending. Check permission refusal, logout, account switching and token rotation with approved test devices before live use.
