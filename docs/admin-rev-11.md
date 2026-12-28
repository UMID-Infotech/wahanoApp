# ADM-REV-11 — Admin-controlled service master catalog

## Cause and correction

The non-demo server startup used to call `ensureServices()`, which upserted the
default Safar and Review master documents into the `services` collection. A
deleted built-in record could therefore return with a different ID after a restart.

Normal startup now calls `initializeServiceCatalog()` (index initialization
only). The admin/public catalog still queries saved database rows; inactive
services are retained, but absent rows never appear as actual services. Do not
manually delete production master documents with existing references.

## Explicit creation

When the owner admin uses Add Service, missing built-in templates are offered
alongside Custom service. Selecting a template only prepares a draft. Explicit
Create service uses the existing POST endpoint and the reserved code, canonical
slug and existing workflow mapping. It creates the service inactive, purchases
disabled, without plan pricing or automatic integrations. Configure plans and
availability separately. The server rejects template creation by sub-admins,
non-template impersonation, incorrect integration/type or slug, and active/new
purchase-enabled creation. Existing permissions, service IDs, delete protection
and custom service creation remain unchanged.

A newly created document has a new ID. Existing orphaned references from a
previous manual deletion are NOT automatically relinked. Inspect and reconcile
such references separately with owner approval; this change does not migrate,
delete, reseed or repair any production data. The explicit legacy FAQ migration
and disposable test fixtures still use `ensureServices()`; do not run that
migration to administer the service catalog.

## Verification

- Root: `npm run typecheck`, `npm run build:deploy`.
- Targeted regressions: `node --import tsx --test tests/admin-services.test.mjs tests/mobile-plan-details.test.mjs tests/service-pricing.test.cjs tests/group-b.test.mjs tests/plan-media.test.cjs`.
- Isolated local MongoDB: `node --import tsx --test tests/website.integration.mjs tests/reviews.integration.mjs`.
- Mobile: `cd apps/mobile && npx tsc --noEmit`.
- Actual local server startup on a disposable empty database: services stays empty.
  Restart on a disposable catalog after deleting a test Review record: it stays
  absent, existing Safar unchanged.
- Production verification: use read-only admin/database checks after deployment.
  Deactivate unwanted services; do not delete live linked data to test the fix.
