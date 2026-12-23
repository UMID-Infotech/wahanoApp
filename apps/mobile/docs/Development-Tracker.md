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
