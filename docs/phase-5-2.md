# Phase 5.2 · Multi-service management

Development baseline is Group A at e18fe3c4d002fcdb0b7769098e1ca52cf68369b1. Release the server and web client together after testing. Generated bundles from the baseline are stale.

## Admin walkthrough

1. Open Manage services. The existing Safar Suraksha and Review services retain protected workflows. Select Verified Driver on a dedicated WAHANO service to enable manual requests. Only one service may accept them. Saving a draft does not install a new integration.
2. Open Plans & services and select a service. This updates the global service selector. Use the linked editor for Safar or Review plans. For a custom fixed offer, use Manage services. Keep new plans inactive until their configuration is verified.
3. For Safar, return to Plans & services and refresh. Verify the Lawyered product against the provider for the target environment. Never copy staging IDs to a live database without verification. A saved product takes priority over LAWYERED_PLAN_MAP. The server rejects missing mappings before a new checkout. The legacy default only remains for previously issued orders without a snapshot. Check existing active plans before release.
4. Select Promotional banners or Instructions & benefits. The selected service owns these records. For an automatic CTA, check Open the selected service workflow. A blank link opens the details page. Existing explicit links remain unchanged. Check the web and mobile visibility switches separately.
5. Confirm that pausing sales hides workflow banners. A badge request requires an authenticated driver and a staff decision. Payment never grants a badge. No API secrets belong in the service editor.

## Development and release checks

The registry is in server/modules/services/registry.ts. Only register integrations after implementing the matching order validation, payment verification, fulfillment and client journey. Service action paths are web paths. A future native client should use the action key and its own screens. Do not dispatch based on the editable name, slug or a client-supplied provider.

Use a clean isolated worktree with no live credentials. In PowerShell run

```powershell
git fetch origin feature/phase-5-2-multi-service
git worktree add --detach ../wahano-p52 FETCH_HEAD
Set-Location ../wahano-p52
npm ci --include=dev --no-audit --no-fund
node --test tests/phase-5-2.test.mjs tests/api-origin.test.mjs tests/group-a-*.test.mjs
npm run lint
npm run typecheck:server
npm run build:deploy
npx tsc --noEmit
```

Before release test Admin and Sub-admin permissions, concurrent mapping changes, banner links, service filtering, historical reports and both free and paid checkout using disposable fixtures. Rebuild the route tree through the normal build. No database migration is required for legacy service codes. If rollback is needed, pause new sales and reconcile pending orders before returning to a release that cannot read provider snapshots. Preserve all records.
