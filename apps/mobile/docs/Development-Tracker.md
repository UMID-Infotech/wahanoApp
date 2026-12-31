# WAHANO mobile tracker
Scaffold ready. Runtime and all device checks pending. Pair each screen ID in Developer-Handover.md with a PR and API source. Use Verified only after device evidence.
 
| Phase | Scope | Acceptance | Status | Evidence / owner |
|---|---|---|---|---|
| M1 | Setup | Match Node, npm, Expo, lockfile and clean launch on two machines. | Open | Mobile developer |
| M2 | Design | Demonstrate accessible shared controls and all data states. | Open | Mobile developer |
| M3 | Navigation | Verify tabs, deep links, Back and protected screens. | Open | Mobile developer |
| M4 | Session | Verify cookie persistence, logout and blocked access. Keep OTP pending. | Open | Mobile developer |
| M5 | Home | Refresh a changed test service from Admin on the phone. | Open | Mobile developer |
| M6 | Catalogue | Verify plan slug, mobile visibility and disabled unsupported CTAs. | Open | Mobile developer |
| M7 | Profile | Preserve drafts. Block real media until the direct contract is ready. | Open | Mobile developer |
| M8 | My Services | Separate expired, active and pending states for test drivers. | Open | Mobile developer |
| M9 | Rides | Test denied permission, active ride recovery and private feedback. | Open | Mobile developer |
| M10 | Wallet | Reconcile entries and show pending, paid and cancelled requests. | Open | Mobile developer |
| M11 | Support | Identify fixture screens. Confirm real writes before claiming delivery. | Open | Mobile developer |
| M12 | Checkout | Demonstrate approved sandbox cases only, including interrupted payment. | Open | Mobile developer |
| M13 | Regression | Repeat on both platforms, three languages and two drivers. | Open | Mobile developer |
| M14 | Handover | Deliver build instructions, test evidence and unresolved API list. | Open | Mobile developer |

## Device record
For each machine record OS, Node, npm, Expo SDK, React Native, React, Expo Router, TypeScript, lockfile commit, phone OS, Expo Go or dev client version and launch outcome. Both records pending.
## Backend dependencies
Agraj to confirm test origin, synthetic users, session compatibility, private uploads, OTP, tickets, notifications, invoice and activation contracts. No production access needed.

### MOBILE-03.2 | 23 December 2026

The header city row is removed. First authenticated foreground setup offers a one-time location check when permission is undetermined. No background tracking, address lookup, ride mutation, storage or coordinate logging. A fresh capture is required per future ride action.

Node 24.24.0 isolated checks passed with TypeScript (tsc --noEmit), node --test location.test.mjs theme.test.mjs (8 tests), Expo config introspection and Android/iOS Expo bundle exports. No physical device verification yet.

Device QA pending. While mobile OTP is unavailable, long-press the home logo in Expo development mode, confirm the GPS test and check time and accuracy. Check denial, retry, disabled services and system settings. No driver login is required for this diagnostic. Verify authenticated first-use and both platforms before release.

### MOBILE-03.3 | 23 December 2026

Foreground address lookup uses Expo reverse geocoding on a fresh position. The platform geocoder may need network access. The eight-second timeout retains the fix with an explicit unavailable address. No persistence or ride submission. The header city selector remains removed.

Passed TypeScript, node --test address.test.mjs location.test.mjs theme.test.mjs (13 tests using synthetic data), and Android/iOS Expo exports. Device QA pending. Long-press the logo in development, confirm Test GPS and address, and verify address, timestamp and accuracy locally. Avoid sharing precise addresses. Test offline and retry.

### MOBILE-04.1 | 23 December 2026

Updated the shared sign-in and registration screen against Figma 3:2231 using the approved palette, shared ImageKit logo and bundled car illustration. Indian number formatting and input validation only. SMS, verification and account creation are pending. Terms and support destinations still need confirmation.

Passed TypeScript, node --test *.test.mjs (16 tests), mocked input and notice checks, and Expo Android/iOS exports. Device review pending for keyboard layout, gradient, small screens and logo fallback.

## MOBILE-04.2 and 04.3 — Local demo OTP and driver registration

Run npm run demo:server with a ready local wahano_demo database. Point Expo at the PC LAN origin via EXPO_PUBLIC_API_BASE_URL. Use a synthetic Indian mobile number. Match the six-character reference to the demo terminal code. No SMS or voice delivery. Normal and production servers reject these challenges.

POST /api/auth/driver-otp/request accepts phone. POST /api/auth/driver-otp/verify accepts phone, challenge and code. Recheck the driver session via /api/auth/me. A new demo driver gets a temporary name and non-deliverable email until profile completion. Existing accounts retain their details.

Automated checks passed for mobile tests, mobile and auth route TypeScript, Android and iOS Expo exports and isolated OTP tests with mocked database methods. Device QA pending for cookies, Home, GPS prompt and repeat login. Real SMS remains pending.

## MOBILE-04.4 — Driver demo sign-in

Match the six-character terminal reference, then enter the four-digit code. It expires after five minutes. Resend is available after 30 seconds, up to five requests per number in ten minutes. Five wrong attempts within ten minutes stop further attempts across resends. Limits are in memory for the local demo process.

The API checks the blacklist and account eligibility at request and verification. Eligible new drivers land on Home after verification. Driver OTP sessions last 30 days. Tap the avatar and confirm Log out. Password-based sessions are unchanged.

Passed 16 mobile and 5 isolated backend tests, mobile and auth TypeScript checks and Android/iOS Expo exports. Physical phone checks pending for session persistence, logout and admin blocking. No live delivery or checkout changes.

## MOBILE-04.5 — 2Factor SMS delivery

The non-demo backend reads TWOFACTOR_OTP_ENABLED=true, TWOFACTOR_API_KEY and optional TWOFACTOR_OTP_TEMPLATE from the server environment. Keep keys out of Expo and Git. Demo mode remains terminal-only. Confirm SMS-only account settings before a chargeable test. Use an isolated LOCAL_MONGODB_URI with npm run dev:server. Successful verification can create a driver there.

WAHANO verifies the four-digit code. Only the manual SMS endpoint is called. No automatic retries, voice API or terminal fallback. Provider acceptance does not guarantee handset delivery. Challenges and limits are per process and reset on restart. Check shared storage before adding server instances.

Passed 10 isolated auth and SMS tests, 16 mobile tests, auth and mobile type checks and Android/iOS Expo exports. Account permissions, template eligibility and physical delivery remain unverified.

## MOBILE-07.8 — Swipeable Home catalogue and All Services

Home now renders every mobile-visible service in API display order as a single manually swipeable row of equal-width regular cards. The three-colour gradient cycle and admin icons are preserved; regular service names can wrap instead of being limited to three lines. View All and the Services footer tab both open `/services`. The shared catalogue renders all active mobile services as a responsive three-column grid (two on very narrow screens), with loading, empty, retry, stale and pull-to-refresh states. Details still open by service slug and retain the originating Home or Services tab. Rides and My Purchase remain unlinked. No new dependencies, backend endpoints, database or purchase changes.

Isolated checks on Node 24.24.0 using the locked mobile dependencies: six catalogue tests passed (`node --test service-catalogue.test.mjs`), all 24 mobile tests passed with the existing TypeScript-compatible tsx loader (plain Node has a pre-existing extensionless shared-theme import resolution error), two plan-detail regression tests passed, mobile TypeScript passed (`npx tsc --noEmit`), and Android/iOS Expo JS bundle exports passed. The catalogue tests use navigation and native component doubles; no live API or database was accessed. Physical Android/iOS QA remains open: swipe across all seven local test services, check long labels/large fonts, View All, footer navigation, detail back navigation, refresh and empty/error states. No APK/release or production migration performed.

## APK-01 — Android first testing preview

Approved remote test target: https://wahano.com for both API and web; Android application ID `com.wahano.app.preview`, name Wahano Preview, version 1.0.0 / versionCode 1. The only EAS profile is internal Android APK distribution. Its public environment contains the two approved HTTPS origins and the existing public ImageKit endpoint. The config rejects unknown cloud build targets, unexpected package/media settings, or missing/incorrect preview origins. The local Expo development environment remains configurable. No signing keys, project owner ID, tokens, server credentials, or production profile are committed.

Six preview configuration tests and twenty existing mobile tests passed on Node 24.24.0; TypeScript and public Expo config checks passed. Android JS bundle export passed; the bundle contains https://wahano.com and no localhost:5000, localhost:5173 or wahano.in origin. These are isolated checks, not a signed native APK or physical-device test. EAS account/project ownership and signing are still pending. Build only after merged backend/web regression checks, verified Hostinger test deployment and disabled live integrations. No database migration, upload, live OTP, payment, or provider activation was performed.

## APK-01.4 — Expo patch alignment and linked project (27 December 2026)

First EAS build `1635be4e-8f69-497d-ac52-cbba13fb389c` created the approved Android signing credentials but failed resolving native Expo dependencies because Maven Central returned HTTP 429. Expo Doctor also identified three SDK 58 patch mismatches. Direct dependencies are now expo ~58.1.5, expo-linking ~58.0.18 and expo-router ~58.1.2, with the reviewed npm lockfile updated for their transitive dependencies. React Native, Android package, app version and preview URLs are unchanged. The public EAS owner and project ID are synchronized to `@umid-infotech/wahano-preview` / `1adc6b70-f5c7-4595-bd13-af554b9cc749`. No credentials are committed.

Isolated verification: npm ci succeeded, Expo Doctor 20/20, 30 mobile tests passed with the tsx loader, TypeScript passed and Android JS bundle export passed. The public Expo config resolves the linked project and approved package; the bundle contains https://wahano.com, not localhost or wahano.in. Native EAS build must be retried with the existing signing key after the external Maven rate limit clears; no signed APK or device QA has been completed yet. No backend, hosting, database or integration changes in this patch.

## APK-01.5 — Android Expo modules source-build fallback (27 December 2026)

The second Android EAS build used the updated SDK 58 patch versions but still failed on Maven Central HTTP 429 while resolving nine precompiled Expo modules. Use the documented Expo Autolinking Android-only `buildFromSource: [".*"]` configuration so publication-backed Expo modules use their installed Gradle sources instead of those prebuilt Maven artifacts. No SDK, dependency or lockfile versions, iOS configuration, backend URLs, signing credentials or application behavior were intentionally changed. Other Maven dependencies may still need network access, and source builds may take longer.

Verification in the isolated mobile checkout: npm ci succeeded; the installed Expo Autolinking CLI emitted the configured source-build rule and reported Android Gradle source files for all nine previously failing modules; all 31 mobile tests passed with tsx, TypeScript and Expo Doctor 20/20 passed, and the Android JS bundle export passed. Native EAS compilation and physical device QA remain pending. Reuse the existing preview project and Android signing key. Do not repeatedly retry if an external Maven rate limit persists.

## APK-01.6 — Pin SDK-compatible native animation dependencies (27 December 2026)

The third EAS build progressed past the previous Maven HTTP 429 dependency failures but failed in `:expo-modules-core:buildCMakeRelWithDebInfo[arm64-v8a]`. Automatically installed peer dependencies were Reanimated 4.9.0 and Worklets 0.15.0, whose native headers require `WORKLETS_STABLE_API_TARGET`. The installed Expo SDK 58.1.5 recommends Reanimated 4.7.1 and Worklets 0.13.3. Pin both exact versions directly and regenerate the mobile lockfile. The resolved pair supports React Native 0.88, and Expo Modules Core 58.2.4 accepts Worklets >=0.13.0. Keep the Android source-build fallback, preview package, public origins, EAS project and signing settings unchanged.

Verification: clean npm ci (545 packages), deduplicated dependency tree, Expo Doctor 20/20, Expo install --check, TypeScript, all 32 mobile tests (Node with tsx loader) and Android JS bundle export passed. The exported bundle retains https://wahano.com and no localhost:5000, localhost:5173 or wahano.in origin. A host C++20 release-mode syntax-only check of the installed Worklets Synchronizable header chain passed without the newer macro; this is not a full Expo Modules Core or Android NDK compilation. Full native Android compilation, signed APK generation and physical device QA remain pending on EAS. No backend, website, database, hosting or live integration change.

## MOBILE-09 / 10 / 10A — Service details navigation and shareable driver review profile

- Service details now uses the existing Menu footer and safe bottom padding; no separate Back CTA.
- Menu → My Account → My Review & Rating opens the signed-in driver's review profile. Rating breakdown, visible reviews and trip count use existing Review and Ride records. Customer reviews are paginated; no example ratings, names or photos are embedded.
- Existing account and badge records provide name/verified state. Optional photo URL, city, birth date, experience and about fields live under the existing User driverProfile; no defaults or data backfill. Unavailable values are omitted/labelled. Only existing public HTTPS ImageKit photo URLs are returned; private verification evidence remains private.
- GET /api/driver/review-profile?page=1 (driver cookie); POST /api/driver/review-profile/share with explicit consent enables the permanent random link. The public website /driver/:code calls GET /api/public/driver-profiles/:code?page=1 without login. No purchase/expiry gate; inactive or restricted accounts are unavailable. Public Call/WhatsApp use the registered mobile after sharing consent. Passenger names are abbreviated, phone and private records are never returned.
- Local-only external sample fixture: JSON and guarded import script are delivered separately, not committed. It inserts 162 labelled synthetic records, checks the local database only, is repeat-safe, and supports fixture-only cleanup. Do not import it into production.
- Validation: mobile regression suite (38), web/server and mobile TypeScript, local MongoDB public profile integration, web/server production build. Physical Android/iOS review remains pending.

## MOBILE-10B / 10C / 11 — Automatic public profile and driver profile editor

- An active driver with a successful review subscription (including expired) or an allocated trial ride (including exhausted allowance) is eligible for a stable public UUID. Successful activation and trial assignment provision the code; owner reads repair a missing code. Existing UUIDs are preserved. No manual creation step, no expiry-based revocation. Ineligible or restricted accounts cannot expose public profiles.
- App and public web use the existing blue ScreenGradient/shared theme for driver identity and rating summary; the public website uses the existing ImageKit Wahano logo linked to https://wahano.in. Public Call/WhatsApp use the registered mobile; the signed-in driver's own screen shows the shareable link instead.
- Menu → Profile edits personal information and multiple vehicles. Registered phone is read-only, verification-linked identity fields are protected, and registration is hidden from the public profile unless explicitly enabled. Admin driver directory reads the same records. No new collection, migration or backfill.
- Avatar, six vehicle photos and one video per vehicle upload directly to ImageKit using server-authorized, scoped short-lived tokens. The API accepts only verified file metadata and owner-specific paths. Photos: JPEG/PNG/WebP up to 5 MiB each. Video: MP4/MOV/WebM up to 30 MiB and 60 seconds. Private verification documents stay separate. ImageKit must be configured in the local backend to test actual uploads; no credentials in app or repository.
- Local verification includes MongoDB profile integration with mocked provider metadata, mobile regression, TypeScript, web/server builds and Android JS export. Physical Android/iOS, signed native build and real ImageKit transfer are pending. No production deployment or live integration activation.

## MOBILE-10D / 11A — Public link and media reliability
- Both Menu → Profile and My Review & Rating show the same automatically provisioned code on a shared Open/Share component. Owner reads repair missing eligible UUIDs; legacy manual POST remains only for older-client compatibility. No creation CTA. Expired subscriptions and exhausted rides remain eligible. Restricted/inactive drivers are unavailable.
- Link opening checks the website proxy before launching the browser and distinguishes missing public profiles from local web connectivity. LAN links explicitly require the local website to be running (start Vite with --host 0.0.0.0 --port 5173) and cannot be shared over the public internet. Hosted HTTPS configuration remains unchanged.
- Direct ImageKit upload reports authorization, actual byte-transfer progress (where available), verification, saved feedback or a slot-local error. The app uses the existing SDK-matched Expo filesystem module for missing picker file size. Provider details may omit MIME/duration; the backend requests authoritative metadata by verified file ID without weakening the owner/path/file constraints. No public upload of private verification records.
- Mocked provider, isolated local MongoDB and JS transfer tests cover the flow. Actual device and real ImageKit credentials/transfer still require local QA.

## MOBILE-11B — Profile UI cleanup
Removed the two explanatory paragraphs from the shared public link card, retaining the URL, Open/Share actions and actionable error feedback. Add vehicle CTA appears only when the driver has no saved vehicles. Existing vehicle cards, edit and media actions, and server data/API contracts are unchanged.

## MOBILE-12A/B/C — Service purchase and checkout (development)
- Select the actual Safar plan slug or ReviewPlan ID. Mobile checkout verifies the entered phone only if the driver has no existing session. OTP provisions the same driver account; there is no separate signup.
- Native session issues an expiring, one-use checkout grant. The browser exchanges it for a short-lived HTTP-only session and uses the existing Razorpay, wallet, coupon and order verification flows. No card data is handled by Expo.
- Safar confirms registered phone and fills only a temporary OTP email with the purchase details. Provider activation remains separate. Review retains approved-verification eligibility, subscription and renewal rules.
- Local testing: backend port 5000; web port 5173 must be reachable from the phone; EXPO_PUBLIC_API_BASE_URL and EXPO_PUBLIC_WEB_BASE_URL must point to the local machine. Production browser checkout requires HTTPS.
- Payment confirmation is based on backend results, not browser navigation. In-place retry is provided for unconfirmed payments; do not repay an ambiguous order. My Purchase, verification screens, ride management and physical-device gateway testing remain separate.

### MOBILE-12D — Native checkout
- Checkout form, OTP, plan summary, coupon, wallet, GST and confirmed receipt are native screens. The Razorpay-only WebView opens after the server creates an exact-amount order; it closes on callback and the app verifies the signed payment on the backend.
- No external browser is used for checkout. Recognised UPI app intents can leave the payment window and return through the provider flow. Native SDK/full UPI intent and physical-device return compatibility still require test-mode verification before release.
- Paid/uncertain orders are not treated as successful by the UI. Retry verification uses the original proof; gateway failures must be confirmed before allowing a new order. Process-death recovery is not part of this change.

## MOBILE-13A/B/C — Purchase, wallet and payment history

- Native My Purchase (footer and menu) lists the authenticated driver's Safar applications, Review subscriptions and recorded Safar checkout attempts. Payment and activation states are independent; historical entries stay visible after catalogue changes. Renew uses the current purchasable plan and ordinary checkout, never a historical price.
- Wallet (header and menu) uses the existing driver wallet endpoint, actual available monetary value, earned/redeemed/locked/expired/reserved coin totals, current rules, batch validity and ledger history. Shared balance refreshes on screen focus and confirmed checkout. No top-up or withdrawal functionality.
- Native Payment History shows recorded transaction amounts, service/plan, order/payment IDs and confirmation date; missing historical values remain unavailable instead of being invented.
- Read-only history endpoint scopes records to the signed-in driver, including unlinked legacy Safar applications matching the registered phone. No database migration, new collections, provider calls or production deployment.

### MOBILE-13B.1 — Wallet balance clarity
- The shared header displays available and locked coin counts separately; a missing response is not shown as zero.
- Wallet card displays current unexpired coin total (available + locked + reserved), its current-rule value, available redeemable value and locked value separately, plus next unlock and reserved coins when present.
- Display only: existing database records, coin credits, unlock periods and redemption rules are unchanged.

## MOBILE-14A/B/C/D/E/F — Ride management and per-ride feedback QR
- Rides tab and Menu open native ride management. Start/end use the existing foreground fresh GPS capture; address lookup falls back to actual coordinates when unavailable. No passenger inputs or continuous/background tracking.
- New rides retain active service, subscription/trial and one-ongoing-ride checks. Owner history and completion remain accessible if the service is subsequently unavailable; new starts stay blocked.
- Active ride restored from server on focus, with elapsed duration from stored start time. Native end action opens a unique, existing ride-feedback token QR. QR is generated with the existing QR encoder and rendered locally inside a script-disabled WebView; no external QR service and no ImageKit upload for generated QR symbols.
- Pending ride QR can reopen; poll for feedback status while QR is open. Public form displays the immutable ride reference and collects passenger name, mobile, six existing ratings and optional comment. Existing review privacy, duplicate protection, daily limits, moderation and visibility delay stay intact.
- Local QR requires both devices to reach the existing website origin; hosted mode requires a configured HTTPS website origin. No model/collection migration or production activation.

### MOBILE-14.1 — Ride eligibility correction
- An authenticated active driver may start a ride with an active Review & Rating subscription or unused admin-granted trial review rides; verification/profile approval is not a ride-start condition. Ride vehicle association is optional: use an owned profile-linked vehicle or the sole saved vehicle, otherwise leave it unlinked.
- Remove Explore Services from Rides; describe remaining trial rides as review access rather than trip allocation. Existing review, trial consumption, daily limits, service visibility, moderation and unique QR rules are unchanged. No data migration or synthetic vehicle records.

### MOBILE-14.2–14.4
- New passenger feedback is accepted automatically and published after the captured Business Rules visibility delay; existing moderation statuses remain unchanged. Flag/reject/hold/restore remains admin-controlled.
- Separate admin Review Plans & pricing navigation removed; old route redirects to Manage Services. Restricted pricing-only staff retain their editor inside Manage Services.
- Review Operations driver filter searches the full driver collection by literal partial name or mobile, across all four tabs; staff suggestion phone numbers are masked.

### MOBILE-16A–D · Driver complaints · 29 December 2026

Menu → Help & Support → Complaints covers screens 44–46 in one account-scoped view. Drivers can select any listed service, submit a comment, filter history and expand a record for IST timestamps, status changes and resolution. Name and phone reflect the current logged-in profile. Existing Admin workflow and notification records are reused.

Passed locally with synthetic data and simulated mail. The complaint integration suite passed 5 checks including access isolation, lifecycle and submission for all three service states. The mobile suite passed 42 tests including a simulated form submission and double tap. Web, server and mobile TypeScript and build:deploy passed.

Pending device QA. Submit in Expo Go, compare the ID with Admin, change status, pull down to refresh, check the resolution and switch accounts. No live delivery, production deployment or notification inbox work in this milestone.

### MOBILE-16 · Owner check

Agraj confirmed the complaint checks passed on 29 December 2026.

### MOBILE-17A · Driver inbox API

The authenticated driver can read existing payment request and complaint alerts in descending time order, page through tied timestamps, get an unread total and mark one or all records read. The first read time is preserved. The driver ID always comes from the authenticated session. No migration or external delivery is involved.

Run node --import tsx --test tests/driver-notifications.integration.mjs from the repository root with local MongoDB. The suite uses an isolated database. Bell, inbox UI and tap handling are scoped to MOBILE-17B. New event producers and push delivery are pending.

Local verification passed 10 backend checks covering driver inbox, complaints and email handling, 42 mobile regressions, web/server/mobile TypeScript and build:deploy. No device or live delivery test was run for this backend phase.

### MOBILE-17B–D · In-app notifications and opt-in push · 29 December 2026

The header and Menu link to the private inbox. It supports paging, read status, mark all, refresh, IST dates, account-specific complaint navigation and current payment request details. Business events and optional device delivery are documented in docs/notifications.md at the repository root. Install the updated mobile lockfile before starting Expo.

Passed 43 mobile tests and 28 local integration checks across driver notifications, email, complaints, checkout, payments, reviews and wallet. The wallet test plan now includes the same synthetic provider mapping as the checkout fixture. TypeScript, build:deploy and Expo exports for Android and iOS passed. The optional Expo web target lacks react-native-web. The website builds separately.

Physical QA and live push remain pending. Verify the bell and Menu, update a test complaint, refresh the inbox, tap the alert to check the expanded complaint, then test mark all and switch accounts. Test notification permission and push reception separately in native builds when authorized. No external push, live payment, provider activation or deployment was performed.

### MOBILE-17D.1 · Expo Go compatibility

Use the Expo Go runtime detector before loading native push or fetching device preferences. In-app alerts remain available. On a phone, restart Metro with a cleared cache, sign in and verify the bell and inbox without push warnings.

Local checks passed 44 mobile tests including simulated Expo Go on Android and iOS, mobile TypeScript and Android bundle export. Physical confirmation is pending.

### ADM-PAY-01 · Implemented in MOBILE-18A

Admin → Payments → Payment requests (/wahano/admin/payments). Replace the driver dropdown with a searchable input for partial driver name or mobile number. Show matching drivers and require selection. Include every service in the service dropdown regardless of status, including Active, Inactive and Coming Soon. Preserve the collection-only workflow. No payment changes in MOBILE-17D.1.

### MOBILE-18A–F · Custom payment requests

Admin can search by partial name or phone and choose an existing service regardless of availability. The amount is the GST-inclusive total. The driver can open a notification or use Menu → Payment Requests to review, pay or retry a collection. The dedicated screen shows the current account, purpose, instructions, timeline and gateway references. Paid and cancelled requests have no checkout action. Service purchases, commissions and wallet use are separate.

Local evidence: 45 mobile tests, 19 backend tests with isolated MongoDB and simulated providers, a simulated Admin form check for partial name/phone, reselection, all service states and ₹200 submission, and Android/iOS bundle exports. The mobile double-tap and verification-timeout test reuses the same payment proof. The backend checks different drivers, exact amount, no wallet or commission, cancellation, failure confirmation and repeated capture callbacks.

Physical QA remains open. On a test driver, compare the same request in Admin, notification and Menu. Use a separately approved Razorpay test configuration to verify a captured transaction, failure, retry and refreshed history. No live payment, production change or external gateway test was performed.

### MOBILE-19 · Chalan Pay Home shortcut

The yellow card below the Partner banner opens the existing complaint form. Guest login retains the Chalan Pay intent. The form resolves the available complaint catalogue ID by name, including inactive and coming-soon records. No service is created. A missing or ambiguous match requires manual selection. The standard complaints and ticket history routes remain available.

ImageKit path under the account root is wahano/icons/services/chalan-pay.svg. Use a transparent monochrome SVG. The app tints it navy and falls back to the receipt outline icon. The owner will upload the asset.

Passed 47 mobile tests, TypeScript and Android/iOS Expo exports. Verify the icon, layout and signed-in and guest flows on a phone after upload. No backend or production change.

### MOBILE-20–22 and complaint form refinement · 29 December 2026

Complaint form: show only service names in both the selector and selected value. All service statuses remain selectable; complaint status/history and Chalan Pay matching are unchanged. No Company Settings changes.

Menu → Terms & Conditions opens the published mobile service terms from GET /api/website?channel=mobile. All Services is the default; choose a service or language (English, Hindi, Hinglish), open a catalogue card and read its full text. No fallback legal copy, privacy-policy assumption or admin change. Pull to refresh; missing/failed content is explicit. Menu → Tutorials opens the existing Educational Videos route and Back returns to the caller.

Before a new or renewal purchase (including a wallet-covered zero-amount confirmation) or a custom payment request, check the initially unchecked consent against the exact service ID and locale text, then re-fetch the terms immediately before opening payment. The new-payment action stays blocked when terms are missing, stale, changed or unavailable. For custom requests tied to services not exposed on the mobile CMS, terms are unavailable and payment is blocked. Already charged orders can still be verified/reconciled without consent. No server consent record or backend payment enforcement is introduced; this is a mobile UI/handler guard only. Admin must enter and save actual terms for applicable services and at least the intended language before driver payment is possible.

53 mobile automated checks passed, including actual component doubles and mocked gateway flows; mobile, web and server TypeScript passed. Android and iOS Expo JS bundle exports passed (not signed APK/IPA builds). Physical-device navigation, checkout form preservation and real Razorpay sandbox confirmation remain pending. No production, database, admin, website or live gateway changes.


### APK-02 — Official Android release profile

Production profile produces a signed installable Android APK (not Expo Go or a development client) using the current approved `https://wahano.com` API and web endpoints. Official app: Wahano, Android application ID `com.wahano.app`; linked EAS project unchanged. Preview remains available under its separate package. Replace `assets/icon.png` with the client-approved 1024 × 1024 PNG before building; the official profile does not use the template adaptive icon assets. Hosting the APK at wahano.in does not change its API origin. Migrate the backend first and rebuild with an explicitly approved origin if the API domain changes. Keep the official Android signing key safe for updates.

### MOBILE-15 — Source cleanup

Removed 89 empty mobile source files and nine disconnected fixture-related files. Preserved test suites and seed tools. Compared with ede5d620 in a disposable workspace using Node 24.24.0. Mobile `tsc --noEmit` and `node --import tsx --test *.test.mjs` passed (54/54). Production-profile `expo export --platform android` matched baseline assets and Hermes bytecode after accounting for temporary compiler paths, lengths and checksums. Web build, server compilation and 85 offline route comparisons passed. Root suite retained two existing theme failures (95/97). No physical device, signed APK, database integration or live transaction checks were run.

### MOBILE-16 — Global Terms & Conditions

Supersedes the service-specific consent flow above. Publish the first approved English policy in Admin → Global Terms & Conditions before enabling checkout. Coordinate the web, server and mobile release. Older clients cannot initiate new payments under the new validation rules. Build from source before deploying. Never substitute a service policy automatically.

Verified mobile TypeScript, 54 mobile tests, Android Expo production export, server compilation, web build and web TypeScript. The root test run passed 95/97 with the existing two theme failures. An isolated React DOM and Express check with synthetic records verified publication, update, fallback and stale consent. MongoDB integration, signed device builds and live payments remain unverified.

### MOBILE-16 · Option A integration · 30 December 2026

The global payment policy remains mandatory. Service terms are optional and share the global revision, history and single checkbox. Admin can create, edit or deactivate a service policy. Mobile and web show the applicable documents and preserve English fallback. A new publication invalidates older approvals across services. Existing payment verification is unchanged. Historical ServiceContent text is retained privately.

Offline coverage includes missing, inactive and wrong-service policies, version conflicts, independent service updates and both mobile links. Real MongoDB, device and gateway checks remain pending.

### WAHANO-CLEANUP-01 — inherited catalogue / content cleanup

Removed two disconnected mobile images (login-hero.jpg and splash-icon.png), preserved Expo-configured and rendered images. Company context now handles an absent database configuration rather than receiving fabricated company data. No APK release or production changes.
