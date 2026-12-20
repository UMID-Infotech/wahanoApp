## Driver app handover  
WAHANO   /   UMID Infotech   /   v1.0   /   20 December 2026  
### First milestone  
Launch a clean Expo project on two machines. Show a real test service from the existing backend on a phone. Change the test record in Admin and verify the refreshed screen. This proves the shared setup and API connection before work expands to 50 screens.  
### Repository boundary  
https://github.com/UMID-Infotech/wahanoApp  
Branch wahano-mobile starts at wahano-22 commit 8d672c739a73e479343a12ff92611ce68f7e8ede. Scaffold commit dd8d13e adds 50 empty screen files and 85 support placeholders under apps/mobile/src. Nothing runs yet. No dependencies or native projects were generated.  
### Ownership  
The mobile developer owns Expo setup, UI, routing, typed clients and device checks. Agraj and the web team own Admin, website, backend, database, billing rules and integrations. Coordinate changes to API contracts through a review. Never connect a mobile device directly to MongoDB.  
### Reading order  
Read AGENTS.md first. Follow the setup and architecture pages. The screen index gives paths relative to apps/mobile/src and links each screen to the API keys in the reference. Use Development-Tracker.md for milestones. See the separate AI brief for session continuity.  
### Scope  
Drivers discover services, purchase plans and manage their account. Safar Suraksha uses Lawyered. Reviews and the manual badge are WAHANO services. Passenger QR feedback is web-based. Admin and partner interfaces stay outside the driver app.  
### Readiness  
Only the source and scaffold have been checked. No running mobile build, staging URL, signed media contract or test account is supplied. Ask the project owner for a reachable test API and synthetic drivers through a private channel. Public catalogue work can start without driver credentials.  
  
## Reproducible Expo setup  
### Proposed baseline for both machines  
Use Node 24.21.0 with npm 11.19.0 as the initial comparison pair. Expo SDK 58 targets React Native 0.88 and React 19.3.0. Use TypeScript and Expo Router from the matching template. Confirm current patched versions before the first lock. Record exact installed versions, OS and device builds in the tracker. SDK 58 is not an Expo Go binary version.  
### Developer only  /  first initialization  
From the repository root run each line in PowerShell. Stop for uncommitted work or unexpected branch differences. Create the template in an unused sibling directory because apps/mobile already contains the scaffold.  
`git fetch origin`  
`git switch wahano-mobile`  
`git pull --ff-only origin wahano-mobile`  
`git switch -c mobile/m01-setup`  
`node -v`  
`npm -v`  
`npx create-expo-app@latest ../wahano-expo-init --template default@sdk-58`  
Inspect the generated package before merging. Stop on an unavailable template or a different SDK. Copy only reviewed mobile configuration, route shell and required assets into apps/mobile. Never copy .git, node_modules, template lockfiles or secrets. Preserve src, AGENTS.md and docs. Check for parent workspaces. Keep a mobile-local lockfile if standalone.  
### Build the first lock  
From apps/mobile run npm install, npx expo install --check, npx expo-doctor and npx expo start. Resolve failures before review. Record npm ls expo react react-native expo-router typescript --depth=0 and the exact generator version. Commit package.json, package-lock.json and .nvmrc with the reviewed bootstrap.  
### Second machine  
After setup merges, switch to the same commit and run npm ci inside apps/mobile, then npx expo-doctor and npx expo start. Never rerun the initializer. Compare both dependency reports and verify the same Home screen.  
  
## Device and environment checks  
### Physical phone  
Choose the SDK 58 compatible client at https://expo.dev/go and record the installed Expo Go version per platform. Start Expo and open its QR code on the phone. Test Android and iPhone separately. A client mismatch requires a compatible client or development build. Do not silently upgrade one machine.  
### Network  
Use EXPO_PUBLIC_API_BASE_URL for the approved HTTPS test origin without /api or a trailing slash. Append full /api paths once. Document a placeholder in .env.example. Keep the real value in an ignored local file. EXPO_PUBLIC values are visible to users. No secrets belong there.  
A physical phone resolves localhost to itself. Use a reachable testing host. Open /api/health on the device first. Verify mobile catalogue access and session cookie behaviour separately. The Metro QR code alone does not prove the API is reachable.  
### Native SDKs  
Use Expo Go for supported UI. For a native dependency absent from Expo Go, use an Expo development build. Confirm project ownership, Android package, iOS bundle ID, identifiers and signing access with Agraj first. Never use personal release credentials for project signing.  
After approval, install expo-dev-client with npx expo install expo-dev-client. Configure the authorised EAS project and development profile. Use npx eas-cli build --profile development --platform android or replace android with ios for provisioned devices. Start with npx expo start --dev-client. Rebuild after native module changes. No store submission is included.  
### Reference links  
https://docs.expo.dev/versions/latest/  
https://docs.expo.dev/get-started/create-a-project/  
https://docs.expo.dev/develop/development-builds/introduction/  
https://nodejs.org/dist/index.json  
  
## Architecture and shared UI  
### Navigation  
Use Expo Router file routes in src/app after initialization. Keep route wrappers thin. Import implemented screens from src/screens or service folders. The navigation placeholders are optional layout helpers. Avoid a second NavigationContainer. Never auto-import empty placeholders. Guard private routes and clear history on logout.  
Launch through language and onboarding to login. Restore valid sessions to Home. Proposed tabs are Home, My Services, Rides, Wallet and Profile. Open checkout from a supported plan. Link notifications and support from Home or Profile. Validate every deep link against the current driver and service.  
### Feature boundaries  
Keep Safar in services/third-party/safar-suraksha. Keep review-rating and verified-driver under services/wahano. Feature API adapters call api/apiClient. Reuse shared checkout UI with separate order handlers. Use context for session and language, hooks for data and types for API contracts. Keep transient screen state local.  
### Design  
Inspect packages/theme/colors.ts before defining mobile tokens. Use theme for colour, typography, spacing and shadows. Build Button, Input, AppText, Header, Card, Loader, Skeleton, EmptyState and ErrorState first. Compose HeroSlider, ServiceCard, PlanCard and PriceCard from these. Support screen readers, large fonts, safe areas and keyboard navigation.  
### Content and media  
Read mobile content from Admin-backed endpoints. Never embed promotional copy or plan prices. Localize interface messages in English, Hindi and Hinglish. Use a documented fallback for missing translations. Keep optional sections hidden when empty. Use mobile ImageKit images and thumbnail URLs. Public tutorials use YouTube links. Private verification media needs separate restricted access.  
### Shared behaviour  
Every data screen needs loading, populated, empty, failure and retry states. Preserve forms on Back. Prevent double submits. Test slow network, permission denial, cancelled checkout and two different accounts. Do not cache private records across users.  
  
## Access and discovery  /  1–10  
  
### 01   Splash  •  A  
Restore session once. Route guests to language or login and valid drivers to Home.  
`screens/auth/SplashScreen.tsx`  
  
### 02   Language  •  Local  
Select English, Hindi or Hinglish. Persist choice and allow later changes.  
`screens/auth/LanguageScreen.tsx`  
  
### 03   Onboarding  •  Local  
Explain services and privacy. Skip and finish both lead to login.  
`screens/auth/OnboardingScreen.tsx`  
  
### 04   MobileLogin  •  A  
Use a test phone and password. Preserve phone on errors. Never persist passwords.  
`screens/auth/MobileLoginScreen.tsx`  
  
### 05   VerifyOtp  •  Gap  
Design code entry, resend and expiry. No active OTP or account creation yet.  
`screens/auth/VerifyOtpScreen.tsx`  
  
### 06   Home  •  C  
Render ordered mobile services. Show eligible banners only. Refresh after Admin edits.  
`screens/home/HomeScreen.tsx`  
  
### 07   Services  •  C  
List active mobile entries once. Show an empty state if no service is available.  
`screens/home/ServicesScreen.tsx`  
  
### 08   ServiceDetails  •  C  
Resolve selected ID, localised benefits and media. Hide missing blocks and unsupported actions.  
`screens/home/ServiceDetailsScreen.tsx`  
  
### 09   Plans  •  S/R  
Use Safar plans or driver subscription plans. Keep plan slug separate from service slug.  
`screens/home/PlansScreen.tsx`  
  
### 10   MyServices  •  D/R  
Combine purchase and subscription summaries. Show status, validity and renewal eligibility.  
`screens/home/MyServicesScreen.tsx`  
  
## Profile and checkout  /  11–20  
  
### 11   Profile  •  A/V  
Show driver identity, verification status and profile shortcuts. Clear personal data on logout.  
`screens/profile/ProfileScreen.tsx`  
  
### 12   PersonalDetails  •  A/V  
Prefill editable draft fields. Do not promise an account update until a write contract exists.  
`screens/profile/PersonalDetailsScreen.tsx`  
  
### 13   VehicleDetails  •  V  
Capture vehicle details and registration. Preserve edits through Back and Next.  
`screens/profile/VehicleDetailsScreen.tsx`  
  
### 14   Documents  •  D  
List Admin-issued documents. Keep document collection for verification separate.  
`screens/profile/DocumentsScreen.tsx`  
  
### 15   VehiclePhotos  •  Gap  
Preview front, rear and both sides. Allow replacement. No server file upload.  
`screens/profile/VehiclePhotosScreen.tsx`  
  
### 16   VehicleVideo  •  Gap  
Preview and remove vehicle video locally. Never publish private vehicle evidence to YouTube.  
`screens/profile/VehicleVideoScreen.tsx`  
  
### 17   ProfilePreview  •  V/Gap  
Review all fields. Block live submission until private direct media references are supported.  
`screens/profile/ProfilePreviewScreen.tsx`  
  
### 18   VerificationStatus  •  V  
Show pending, approved or rejection remarks. Reopen corrections without losing the draft.  
`screens/profile/VerificationStatusScreen.tsx`  
  
### 19   CustomerDetails  •  A/S  
Prefill customer identity and confirm selected plan. Ask only for missing required fields.  
`screens/checkout/CustomerDetailsScreen.tsx`  
  
### 20   Checkout  •  S/R/P  
Display server quote, wallet, GST and final payable. Block payment on stale quote.  
`screens/checkout/CheckoutScreen.tsx`  
  
## Payment, Safar and rides  /  21–30  
  
### 21   Coupon  •  S/R  
Validate coupon against selected plan. Remove it and refresh quote. Explain rejection.  
`screens/checkout/CouponScreen.tsx`  
  
### 22   PaymentStatus  •  S/R/P  
Render pending, paid, cancelled or failed from verified results. Avoid duplicate charges.  
`screens/checkout/PaymentStatusScreen.tsx`  
  
### 23   Receipt  •  Gap  
Show verified transaction summary. Enable invoice download only with a real receipt source.  
`screens/checkout/ReceiptScreen.tsx`  
  
### 24   SafarSubscription  •  D  
Show Safar purchases, dates and validity. Do not infer provider activation from payment.  
`services/third-party/safar-suraksha/screens/SafarSubscriptionScreen.tsx`  
  
### 25   SafarActivation  •  D/Gap  
Display pending until provider confirmation. Allow only approved portal destinations.  
`services/third-party/safar-suraksha/screens/SafarActivationScreen.tsx`  
  
### 26   ReviewDashboard  •  V/T/R  
Show eligibility, subscription and ride shortcuts. Block service if approval is missing.  
`services/wahano/review-rating/screens/ReviewDashboardScreen.tsx`  
  
### 27   FreeTrial  •  V/R/Gap  
Show trial eligibility and available ride balance where supplied. No local trial grant.  
`services/wahano/review-rating/screens/FreeTrialScreen.tsx`  
  
### 28   StartRide  •  V/T  
Check access, location permission and current ride before starting. Handle permission denial.  
`services/wahano/review-rating/screens/StartRideScreen.tsx`  
  
### 29   CurrentRide  •  T  
Restore ongoing ride from server. Disable duplicate starts. Offer End Ride.  
`services/wahano/review-rating/screens/CurrentRideScreen.tsx`  
  
### 30   EndRide  •  T  
Confirm end location, show duration and route summary. Retry by refreshing ride status.  
`services/wahano/review-rating/screens/EndRideScreen.tsx`  
  
## Feedback, badge and wallet  /  31–40  
  
### 31   RideQr  •  T  
Render authorised feedback link as QR. Refresh submission status. Never expose passenger contact.  
`services/wahano/review-rating/screens/RideQrScreen.tsx`  
  
### 32   RideHistory  •  T  
Load pages in order. Keep ongoing and completed rides distinct and prevent duplicates.  
`services/wahano/review-rating/screens/RideHistoryScreen.tsx`  
  
### 33   RideDetails  •  T  
Resolve selected ride ID with locations, timestamps and available feedback.  
`services/wahano/review-rating/screens/RideDetailsScreen.tsx`  
  
### 34   Reviews  •  T  
Show only visible ratings and comments. Label pending reviews without revealing private data.  
`services/wahano/review-rating/screens/ReviewsScreen.tsx`  
  
### 35   Performance  •  T/Gap  
Show available metrics. Do not treat one page of rides as lifetime analytics.  
`services/wahano/review-rating/screens/PerformanceScreen.tsx`  
  
### 36   BadgeRequest  •  B  
Explain optional badge and submit one request. Show existing pending requests.  
`services/wahano/verified-driver/screens/BadgeRequestScreen.tsx`  
  
### 37   BadgeStatus  •  B  
Render Admin decision. Display the badge only when verified. No self-approval.  
`services/wahano/verified-driver/screens/BadgeStatusScreen.tsx`  
  
### 38   Wallet  •  W  
Present available wallet balance and server rules. Keep coins and money units separate.  
`screens/wallet/WalletScreen.tsx`  
  
### 39   WalletHistory  •  W  
Display entry type, date, value and unlock state. Explain empty history.  
`screens/wallet/WalletHistoryScreen.tsx`  
  
### 40   Purchases  •  D/R  
Merge histories for display with source-specific IDs, dates and payment status.  
`screens/wallet/PurchasesScreen.tsx`  
  
## Requests, support and settings  /  41–50  
  
### 41   PaymentRequests  •  P  
List custom requests by status. Open a request by ID and refresh on return.  
`screens/wallet/PaymentRequestsScreen.tsx`  
  
### 42   PaymentRequestDetails  •  P  
Confirm purpose, service and amount. Only eligible unpaid requests can start payment.  
`screens/wallet/PaymentRequestDetailsScreen.tsx`  
  
### 43   Help  •  Gap  
Show configured support and FAQ content. Disable missing contact actions.  
`screens/support/HelpScreen.tsx`  
  
### 44   NewComplaint  •  Gap  
Draft service, issue and description. Do not show success without server acceptance.  
`screens/support/NewComplaintScreen.tsx`  
  
### 45   Complaints  •  Gap  
List driver complaints with status and date. No cross-account cache.  
`screens/support/ComplaintsScreen.tsx`  
  
### 46   ComplaintDetails  •  Gap  
Show selected complaint, updates and resolution remarks when supported.  
`screens/support/ComplaintDetailsScreen.tsx`  
  
### 47   Notifications  •  P/Gap  
Display payment alerts where available. A general inbox needs a separate contract.  
`screens/settings/NotificationsScreen.tsx`  
  
### 48   NotificationDetails  •  P/Gap  
Resolve a permitted target by ID. Handle missing or inaccessible records safely.  
`screens/settings/NotificationDetailsScreen.tsx`  
  
### 49   Settings  •  A/Local  
Change language or sign out. Clear cached user data before returning to login.  
`screens/settings/SettingsScreen.tsx`  
  
### 50   Legal  •  C/Gap  
Display published terms for the selected language. Confirm privacy source before release.  
`screens/settings/LegalScreen.tsx`  
  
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
  
## Delivery and acceptance  
Create mobile/mNN-topic from the current wahano-mobile head. Open a pull request to wahano-mobile only. Include paths, evidence, commands, device versions and blockers. Agraj reviews before merge. Never force-push or merge a backend branch without agreement.  
M01   Setup | Match Node, npm, Expo, lockfile and clean launch on two machines.  
M02   Design | Demonstrate accessible shared controls and all data states.  
M03   Navigation | Verify tabs, deep links, Back and protected screens.  
M04   Session | Verify cookie persistence, logout and blocked access. Keep OTP pending.  
M05   Home | Refresh a changed test service from Admin on the phone.  
M06   Catalogue | Verify plan slug, mobile visibility and disabled unsupported CTAs.  
M07   Profile | Preserve drafts. Block real media until the direct contract is ready.  
M08   My Services | Separate expired, active and pending states for test drivers.  
M09   Rides | Test denied permission, active ride recovery and private feedback.  
M10   Wallet | Reconcile entries and show pending, paid and cancelled requests.  
M11   Support | Identify fixture screens. Confirm real writes before claiming delivery.  
M12   Checkout | Demonstrate approved sandbox cases only, including interrupted payment.  
M13   Regression | Repeat on both platforms, three languages and two drivers.  
M14   Handover | Deliver build instructions, test evidence and unresolved API list.  
### Evidence required  
Record a source commit, API or fixture label, platform, screenshots and test outcome for each screen. A fixture proves layout only. Keep all unrun checks open. No customer data in screenshots.  
### Test data request  
Use synthetic drivers with pending and approved verification, an expired plan, a ride awaiting feedback and a wallet with one entry. Keep the API origin and credentials outside the repository. No production calls.