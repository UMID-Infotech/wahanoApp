# Phase 5 Group A development checkpoint

Base efe20b1f6975ff336cdf6d2a59588c34578abada. The branch includes the three HOST-FIX-02 source, test and release documentation changes. Generated assets are intentionally unchanged. Do not deploy this checkout as-is.

## Code ownership

- Keep TanStack routes in apps/web/src/routes. Internal driver screens live under services/wahano and the Safar plans and checkout under services/third-party. Existing imports have compatibility exports.
- core/auth shares the existing password client. core/checkout and core/payments collect gateway evidence. Each service still verifies its own order on the server. Preserve existing eligibility, pricing, ledgers, free orders and renewal logic.
- Driver Plans shows the stored provider state separately from estimated plan dates. Pending or delayed activation is not a request for payment. Refresh reads existing records. The existing Lawyered job handles eligible retries. Investigate unknown historical evidence before requesting any new registration.
- VITE_LAWYERED_LOGIN_URL is an optional public HTTPS portal address supplied at build time. Leave it unset until the approved environment and plan mapping are verified. Never place tokens or credentials in this URL. Only confirmed, current plans offer a link.
- The mock OTP adapter runs in memory under scripts/dev. Tests supply the delivery callback and a fixture directory. No public route, SMS, production session or database writes. The future directory must enforce atomic uniqueness, restricted-account checks, recovery for recycled numbers and verified ownership. Existing purchase history matching by phone or email needs review before enabling OTP.

## Windows PowerShell verification

Use an isolated worktree without credentials. Use Node 22.12+ and npm.

```powershell
git fetch origin dev/phase-5-group-a
git worktree add --detach ../wahano-group-a FETCH_HEAD
Set-Location ../wahano-group-a
npm ci --include=dev --no-audit --no-fund
node --test tests/api-origin.test.mjs tests/group-a-*.test.mjs
npm run lint
npm run typecheck:server
npm run build:deploy
npx tsc --noEmit
git status --short
```

Run the remaining repository tests only with isolated fixtures. Validate generated routes, Admin and Sub-admin on desktop and mobile, service filters, CSV permissions, historical purchases, QR links and delayed payment callbacks before integration. No merge or deployment is included. Roll back in reverse commit order on an isolated branch only with approval.
