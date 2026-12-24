# WAHANO mobile scope
- Work under apps/mobile only. Follow parent instructions. Read docs/Developer-Handover.md, API-Reference.md and Development-Tracker.md in docs before coding.
- Confirm the developer's approval for the current milestone. Check git status and respect existing edits. Use mobile/mNN-topic branches targeting wahano-mobile.
- Preserve placeholders during Expo setup. Keep dependencies and lockfile mobile-local. Reuse existing components, theme tokens and APIs. Never edit root, shared, Admin or server code without separate approval.
- Keep driver data private. Use test APIs, synthetic drivers and labelled fixtures. Never commit secrets or write to production. Keep provider and financial rules on the backend.
- No uploads through Wahano. Use only authorised direct ImageKit uploads. Block unsupported private media operations. Never hardcode service plans, OTP codes or payment results.
- Test changed flows, record device and command evidence, and update docs/Development-Tracker.md. No release, merge, external communication or live transactions without explicit approval.