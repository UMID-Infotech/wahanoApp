## API reference  /  Public and session
Source audit at 8d672c7. Paths below include /api. No live responses were sampled. The letters on each screen refer to these groups. Gap means a complete driver contract has not been verified. Local means no endpoint is needed.
### C   Mobile catalogue and CMS
GET /api/health for reachability. GET /api/services?channel=mobile returns success and services in display order. GET /api/website?channel=mobile returns services, banners and content. Join via service ID and locale. Legacy banner or instruction data may be empty. Confirm the publishing source before enabling CTAs.
Use the service list as an allowlist. Service name, code, slug, provider service ID and plan slug have different roles. Never route by translated title. The public list excludes procurement cost. Use server order and mobile visibility.
### A   Current account session
POST /api/auth/login-mobile with JSON phone and password, optionally role driver. GET /api/auth/me checks the cookie. POST /api/auth/logout requires the session. Protect private routes by role. Verify cookie retention across a restart and removal after logout on both platforms before building private screens.
Do not assume bearer tokens. Treat 401 as expired access and 403 as restricted access. OTP and automatic creation are pending. Use only an authorised synthetic driver. No Admin credentials.
### S   Public Safar catalogue
GET /api/safar-suraksha/plans returns success and plans. GET /api/safar-suraksha/plans/:slug returns success and plan. Resolve by plan slug. Restrict to the selected Safar service. No general catalogue of all third-party plans was verified.
### First proof of integration
Change the title or visibility of a disposable test service in Admin. Refresh on the phone. Confirm the correct row changes without a rebuild. Restore the fixture. Capture a redacted screenshot and the source revision.
Source files under server include server.ts, modules/services/serviceController.ts, modules/services/website.ts, modules/auth/authRoutes.ts, modules/auth/authController.ts and middleware/authMiddleware.ts.

## API reference  /  Driver access
All paths on this page follow /api/driver and require an authenticated driver cookie. Check server/modules/drivers/driverRoutes.ts for mounts. Fetch only data for the signed-in driver. Avoid logging documents, tokens or precise locations.
### D   Safar and documents
GET /safar-suraksha returns plans, activePlan and lastExpiredPlan. Treat missing values as normal. GET /documents lists registration documents supplied by Admin. Confirm attachment access separately. A purchase record alone cannot prove Lawyered activation.
### V   Review profile
GET /verification for profile state and GET /verification/review-access for eligibility. GET /verification/media/:slot is protected. Existing POST /verification uses multipart and server memory in drivers/verificationMedia.ts. Keep submission disabled until secure direct ImageKit upload and reference validation are approved.
### B   Manual badge
GET /verification/badge and POST /verification/badge cover status and request. Admin makes the final manual decision. Do not couple this badge to review eligibility.
### T   Ride lifecycle
GET /rides?page=1 returns rides, 25 per page. POST /rides starts a ride. POST /rides/:id/end completes it. Both need numeric lat and lng plus nonempty address up to 500 characters. Request permission only when required. Never invent coordinates.
POST /rides/:id/feedback-link refreshes access to feedback. Handle submitted or feedbackToken and confirm the public URL builder with the web team. Passenger submission stays on web. Only display reviews returned as visible. See reviews/rides.ts.
### W   Wallet
GET /wallet returns account, rules, batches and entries. Resolve coin value using server units. Avoid exposing supplier fields. See finance/walletRoutes.ts.
### P   Payment requests
GET /payment-requests returns rows and notifications. Match the request ID against current rows before opening details. See finance/requests.ts. This response is not a confirmed all-service inbox.

## API reference  /  Checkout
Use sandbox data only after separate testing permission. This handover authorises no payment or provider execution. Read current server validators before constructing mutations. These are route references, not executable payment payloads.
### R   Review subscriptions
Under /api/driver/subscriptions use GET / for plans and items. POST /preview accepts plan and coupon. POST /order reads requestKey, plan, coupon and version. POST /verify confirms payment. POST /dismiss handles a dismissed order. See server/modules/reviews/subscriptions.ts.
### S   Safar applications
Under /api/safar-suraksha/applications the POST suffixes are /validate-coupon, /wallet-quote, /cancel-wallet, /payment-attempt, /payment-order, /verify-payment and the root application path. Wallet cancellation needs authentication. Wallet use or checkout may require the session. Confirm eligibility and payload with the backend owner first.
### P   Custom requests
Under /api/driver/payment-requests use POST /:id/order and POST /:id/verify. Only the backend verifies gateway results. Never put Razorpay secrets or Lawyered keys in the client. Never hardcode plan 157, provider URLs, GST or price.
### Payment states
Re-fetch on network loss before retry. Keep pending, failed, cancelled and verified outcomes distinct. If activation is delayed, offer refresh and support. Never create another order solely because the provider is slow.
### Outstanding contracts
Confirm OTP, private uploads, support ticket CRUD, general notifications, invoices, analytics totals, activation confirmation and generic service checkout with the backend owner. Keep unfinished writes disabled. For demo fixtures label the source clearly and exclude fixtures from release.
### Validation policy
Capture HTTP method, path, test role, redacted request and response, status, device build and backend revision. Handle validation messages on 400, restricted sessions on 401 or 403, missing records on 404 and timeouts with a safe read retry. Never automatically replay a charge.

## MOBILE-10B / 10C / 11 — Driver public profile and editing

- GET /api/driver/review-profile?page=1 returns the driver's own profile, rating and eligible stable public code. The legacy POST /api/driver/review-profile/share returns the existing/eligible code; the app does not require this action.
- GET /api/public/driver-profiles/:code?page=1 is public. Eligibility is a successful subscription (including expired) or allocated trial rides (even if exhausted); inactive/restricted drivers and ineligible codes return 404. Only public profile fields and public vehicle media are exposed.
- GET /api/driver/profile and POST /api/driver/profile read/update owner profile. POST /api/driver/profile/vehicle adds or edits the owner's vehicle. See profileManagement.ts for field validation.
- POST /api/driver/profile/media/authorize accepts slot, optional vehicle ID, MIME and size; returns a scoped ImageKit upload URL, signed fields and completion ticket. Upload directly to ImageKit, then POST /api/driver/profile/media/complete with ticket and fileId. POST /api/driver/profile/media/remove accepts slot and optional vehicle ID. Slots are avatar, photo0–photo5 and video. Never upload private verification evidence using these public-media routes.

### MOBILE-10D / 11A
The authenticated driver profile response also contains publicCode (null until eligible); it is the same stable code returned by the review profile endpoint. Admin directory reads do not provision codes. The app does not call the legacy share mutation. For media completion the backend verifies the scoped file identity and obtains provider metadata if the file details omit required type/size/duration. No provider credentials are sent to Expo.

### MOBILE-13A/B/C — Driver account records
- GET /api/driver/purchase-history (authenticated driver only, private/no-store) returns `purchases` and `payments` newest first. Both use integer paise amounts (null when unavailable), historical plan names, stored IDs and dates. Purchase rows also provide activation status, payment status, optional Lawyered status, activation/expiry dates, and an optional current catalogue renewal target. Safar checkout attempts are deduplicated against settled applications/payment records. No payment is initiated by this route.
- GET /api/driver/wallet returns the existing account value in paise, coin totals, current admin rules, batches and ledger entries. The mobile header uses `account.value`; coin availability and redemption are calculated by the backend. No client-side credit or redemption mutations.

### MOBILE-14 — Native rides
- GET /api/driver/rides?page=1 returns owner history (25/page), page, count, current ongoing ride, start eligibility (subscription or remaining trial review rides, service available; verification and vehicle optional), and review visibility/status; no passenger contact or token hashes.
- POST /api/driver/rides and POST /api/driver/rides/:id/end use fresh GPS `{lat,lng,address}`. The existing server sets start/end times; concurrent starts and duplicate trial consumption remain prevented.
- POST /api/driver/rides/:id/feedback-link with optional `{websiteOrigin}` returns existing token and, for a permitted configured website origin, `feedbackUrl` and locally rendered `qrSvg`. The existing website client may continue requesting only the token. Completed owner rides only, not already submitted. GET history never returns the token.
- Public POST /api/ride-feedback/preview resolves the token to one completed ride and includes its ride ID. Public submission continues using the existing token, passenger details, six rating values and comment; the server assigns the review to the resolved ride, not any client-supplied ride ID.

### MOBILE-16 · Driver complaints

Authenticated driver sessions use GET /api/driver/complaints for the current name and phone, all service options (including inactive and coming soon), and their own complaint details newest first. Each row includes the CMP identifier, service, comment, status, timestamps and status history. Staff identities and private notes stay internal. Resolution is returned for resolved and closed cases.

POST /api/driver/complaints accepts a service ObjectId in service and a nonblank comment (up to 2,000 characters). The server assigns the driver, initial Open event and timestamps. A successful request returns HTTP 201 and the CMP identifier. Refresh history before retrying an uncertain submission.

### MOBILE-17A · Driver notification inbox

Use the authenticated driver session under /api/driver/notifications. GET / returns rows ordered newest first, unreadCount across all pages, and nextCursor (null at the end). Pass the last nextCursor as cursor and an optional limit of 1–50 (default 20). On an invalid or unavailable cursor, restart from page one. Each row includes id, event, body, createdAt and readAt (null until read). Optional requestId and complaintId refer to database IDs. Resolve them against the current driver's authorized records before navigation. Complaint display IDs add the CMP- prefix.

GET /unread-count returns unreadCount. POST /:id/read returns id, readAt and unreadCount, preserving the first read time. POST /read-all returns updated and unreadCount. Both accept an empty JSON object. These endpoints consume existing in-app records independently of email delivery.

### MOBILE-17B–D · Opening alerts and device preferences

The bell and Menu open /notifications. The signed-in app refreshes the unread count on screen focus, return to foreground and at one-minute intervals while active. Pull down to refresh immediately. An unread item is marked read on tap. Complaint taps recheck the driver's own complaints by CMP identifier. Payment request taps open the dedicated MOBILE-18 request screen. Payment history, wallet, profile, rides, purchases and reviews use fixed app routes. No notification payload can supply a URL.

GET /api/driver/notifications/device returns enabled and registered for this session. POST to the same endpoint with token set to an Expo push token registers the device after consent. A null token removes the registration. Session expiry, logout and invalid-device responses also retire registrations. The push transport is disabled by default and in demo mode. Device alerts require a configured native build. Expo Go can test the in-app inbox.

### MOBILE-18 · Custom payment collection

Menu → Payment Requests and in-app alerts open the dedicated request page. The app resolves the selected ID against GET /api/driver/payment-requests for the signed-in driver. The request supplies the service, purpose, optional instructions, gross amount in paise, status and timeline. The service reference permits inactive and coming-soon services for collection only.

POST /api/driver/payment-requests/:id/order accepts an empty body. The server owns the total and reuses an existing payable order. POST /:id/verify requires the signed Razorpay order ID, payment ID and signature. POST /:id/failure accepts the order ID and payment ID only to check a reported failure against the gateway. It cannot capture funds or mark a request paid. Payment History uses the existing driver transaction records.

The displayed amount includes GST. No extra GST, wallet redemption, service activation or commission is added. There is no tax-rate input or separate tax allocation on this workflow. Verification retries use the original proof in memory while the details page remains open. After an interruption, refresh and reconcile any debit with support before attempting another payment.

### MOBILE-16 · Global Terms & Conditions

GET `/api/website/terms` returns `{current}`. The current revision has a numeric `_id`, publication time and en, hi and hinglish text. A null current revision blocks new payments. Use English when the selected translation is blank. The legal screen and checkout use this endpoint independently of service visibility.

Send `termsAcceptance` with `accepted: true`, the current numeric `version` and the actual displayed `locale` on Safar payment-order and free application creation, review subscription orders and custom request orders. HTTP 412 requires a refresh and fresh acceptance. Existing gateway verification and reconciliation do not require another acceptance. The server records the version, language and acceptance time with the order or application. The parent record identifies the driver or applicant and payment reference.

Admin GET `/api/admin/global-terms` lists revisions newest first. Use `?before=VERSION` for prior pages. PUT to this endpoint with `baseVersion` (0 for first publication), en, hi and hinglish. Send an empty string for an unavailable translation. Conflicting edits return 409. Legacy service-specific content remains in storage.

### MOBILE-16 · Optional service terms (Option A)

The current global revision may include a serviceTerms array. Only active published entries appear on the public endpoint. Match the service ID on a custom request or the product code for a built-in checkout. Display the service text in the resolved global locale, with English fallback. Include its serviceId in termsAcceptance only when a matching policy exists. A missing or inactive service policy never substitutes for, or prevents acceptance of, the global payment policy.

Admin can update a single service using the existing global PUT with serviceId, active, baseVersion and all three language fields. Publishing requires an existing payment policy. The server retains the other policies in the next immutable revision. Clients must refresh after a version conflict. Older clients without service support must be updated before enabling service-specific policies.
