# BUG-01 — Confirm Safar Suraksha pricing and validity in Manage Services

The first Android preview read the public test API response for plan
`lots247-safar-suraksha`: the base price was 1999 INR, GST 18%, total 2358.82,
`price.isPlaceholder: true`, and `validityDays: null`. This caused the mobile
summary to hide the price and display the legacy yearly period. Manage Services
displayed a 365-day fallback, which the unchanged-fields check did not save.

Manage Services now requests explicit confirmation for indicative pricing or
missing validity even if numeric fields are unchanged. Review the selected plan,
selling price, cost, GST and validity, save, and accept the confirmation to
publish the final price. The PATCH sends `confirmFinalPrice: true`; the backend
clears the indicative flag only on explicit confirmation and retains the
selected plan's optimistic concurrency check and existing commercial validation.
Older clients that omit confirmation retain the previous flag. The audit
projection and price history also record the indicative/final state.
No migration, mass edit, historical purchase change, or provider call is included.

Isolated tests: `node --test tests/service-pricing.test.cjs` covers the actual
pricing hook and PATCH/history handlers with test doubles (10 tests). Full
repository typecheck and web/server build must be verified before deployment.
No APK rebuild is needed for this data-only display fix once the updated web/API
is deployed and an authorised admin confirms the plan. Verify the public mobile
API returns the intended final amount, explicit validity, and
`isPlaceholder: false`; reopen the existing app and check the displayed values.
Do not execute a purchase, enable live integrations or change other plans.
