# ADM-REV core — Workstream A, first implementation

Base: 6ccbba8aceda7c6e2fefc024023d05227464320b (development main).
Scope: ADM-REV-01/02/03/04/08, pricing and service configuration slice. This is not completion of the entire Admin audit, custom service commercial model redesign, collection migration, live integration setup or APK release.

## Behaviour
- Missing Safar validity, cost or GST is not silently replaced in Manage Services. Controlled inputs, explicit confirmation, validation, returned commercial record verification and distinct no-change/error feedback. For the known legacy plan, enter and confirm the actual validity; do not auto-update the saved plan.
- Review & Rating displays an actionable Add Plan / Duration link when no tiers are selectable. Existing tiers can be edited, even while the service is inactive. Tier creation does not activate the service or create subscriptions.
- Plans & Services sends explicit validity, requires commercial inputs for commercial changes, preserves legacy absent validity on content-only updates, and uses a conditional timestamp on edit. Review tier edits and service metadata versioned edits reject stale saves.
- Review tiers are published separately as `reviewPlans` using the existing ReviewPlan records, filtered by service identity, active status, channel visibility and coming-soon state. Costs are excluded. Generic review content cannot supply a final subscription price. Existing web and updated mobile Service Summary display canonical rates; old mobile clients receive an indicative content price rather than an incorrect final subscription price.
- Mobile final pricing requires positive configured validity and a non-indicative finite total. The existing purchase placeholder is not implemented by this milestone.

## Verification gate
- Run `npm run typecheck` and `npm run build:deploy` in a complete local source checkout.
- Run `node --import tsx --test tests/admin-services.test.mjs tests/mobile-plan-details.test.mjs tests/service-pricing.test.cjs tests/group-b.test.mjs tests/plan-media.test.cjs`.
- Run the existing `tests/website.integration.mjs` and `tests/reviews.integration.mjs` with **local disposable MongoDB on 127.0.0.1:27017 only**. They create randomly named test databases and drop those test databases in cleanup. Do not run against Atlas.
- Verify mobile typecheck and applicable Expo checks from apps/mobile after dependencies are installed. Test service screen on actual device before any approved EAS rebuild.
- Verify actual Admin create/edit/reopen with browser network responses, then read-only persisted record checks on wahano.com only following approved deployment. Confirm Safar pricing using owner-entered validity and confirm Review tier publication only if owner activates the service.
- Source-only build outputs from an incomplete asset workspace are not deployable. Build from owner's complete repository including static public media; transfer only approved source files and exact required generated artifacts after verified merge.
- Keep review content, tier pricing and custom service pricing ownership under further audit; do not remove legacy collection compatibility or redesign the checkout without a coordinated contract. Existing purchases and subscriptions must retain their stored terms.
- Workstream B owns independent audit/remaining changes; do not edit shared paths in parallel. No remote DB write, seed, collection rename, provider call or APK release.
