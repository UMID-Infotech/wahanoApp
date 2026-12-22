# Group F payment routing

Existing web and mobile API paths stay compatible. The server resolves a registered service before quoting. A checkout uses a Safar application, Review subscription, or payment request as its source. Only one source is permitted. Each endpoint retains its own permissions, payment signature checks, reservations and settlement rules. The common controller checks the order, currency, expected paise and payment identity. A standalone bill only settles that bill, including a bill linked to a badge or Safar. Badge approval remains manual.

## Admin setup

1. Select the existing Safar service in Plans & Services. Enter the numeric Lawyered Plan ID for each product. The external service ID is separate. Confirm entitlement and environment with Lawyered before enabling a plan. Numeric validation cannot check provider entitlement.
2. Existing records use a saved product first, then the explicit LAWYERED_PLAN_MAP slug entry. Only the original lots247-safar-suraksha slug can fall back to 157. The old global default is ignored. Review unmapped old orders before rollout. Do not remove historical mappings while older orders still need them.
3. Configure LAWYERED_LOGIN_URL on the server with the approved HTTPS portal for the same environment as LAWYERED_BASE_URL. Without a valid URL the portal button stays hidden. Keep credentials on the server.
4. A checkout ticket and resulting application retain the chosen ID. Changes to a plan apply to new orders. No bulk database migration is required.

## Activation

The order receipt includes a short-lived activationReceipt. POST /api/safar-suraksha/applications/activation-status accepts JSON with the receipt in the receipt field and returns state and, for active coverage only, the configured portal. Do not log or share receipts. Web polls ten times over about 36 seconds. Later status is available in driver history. Synced means provider registration succeeded. Coverage needs a matching plan and affirmative subscription or activation evidence. A mismatched or ambiguous provider response requires reconciliation. Do not charge again or replay a successful registration. Existing retry jobs handle failed registrations. Confirm job scheduling separately. A provider timeout after acceptance still requires provider-side duplicate protection or reconciliation.

## Verification before release

Run from the repository root with dependencies installed.

    node --import tsx --test tests/group-f.test.cjs tests/plan-media.test.cjs tests/wahano-22.test.mjs
    npm run typecheck:server

In isolated staging, test two vendor-approved products, edit one after order creation, verify the original ID reaches registration, and check that an unmapped plan stops before payment. Test a free order, wallet, coupon, renewal, a manual bill and a repeated callback. Check that pending coverage cannot open the portal. Inspect stored ledger and commission records. Use approved test credentials only.

Future providers need a registered workflow and their own validated adapter. No new provider can be enabled by supplying a URL or ID alone.
