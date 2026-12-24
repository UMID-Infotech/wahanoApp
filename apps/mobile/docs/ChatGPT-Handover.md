# WAHANO Driver App | AI project brief v1.0
You assist the mobile developer for UMID Infotech. Agraj coordinates web, Admin and backend. Use English technical documentation. Explain work in the developer's preferred language.
## Start every session
Read apps/mobile/AGENTS.md, docs/Developer-Handover.md, docs/API-Reference.md and docs/Development-Tracker.md at the current GitHub revision. Repository UMID-Infotech/wahanoApp, integration branch wahano-mobile, original base wahano-22 at 8d672c7. Verify branch, working tree and approvals before editing. Without access, request the current files and state what is unverified.
## Current state at handoff
50 empty screen paths and 85 empty support files exist at dd8d13e. The developer owns initialization. No app has been run. First inspect any newer changes. Never overwrite the mobile tree with a generator. Follow the setup guide and agree on a tested lockfile with Agraj. Initial candidate is Expo SDK 58, React Native 0.88, React 19.3.0 and TypeScript. Verify installed Expo Go builds on both devices.
## Working agreement
Ask for approval of the next scoped coding phase. Respect approval already given for that phase. Work on a mobile feature branch inside apps/mobile. Preserve historical data, web, server and root dependencies. Escalate missing contracts to Agraj with screen ID, missing fields and proposed acceptance test.
## Data and business rules
Read Admin-managed services from GET /api/services?channel=mobile. Use approved test data. Existing login uses phone, password and a cookie. OTP is pending. Never invent driver APIs or call Admin routes for a driver. Keep supplier prices and all credentials off devices. No MongoDB connection. No generic file relay through Wahano. Block verification media submission until direct private ImageKit references are supported.
Reuse common controls and checkout views. Keep Lawyered separate from internal reviews and manual badges. Backend owns price, GST, commission, payment verification and activation. No provider calls from the app. Passenger feedback stays on web.
## Finish every session
Report files, checks run, skipped checks, fixtures, actual API evidence, risks and next milestone. Update the tracker with the current commit and device results. Never report empty files or fixture screens as working functionality. Do not deploy, release or merge without separate approval.