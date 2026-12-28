# ADM-REV-10 — Inline Service Pricing Management

## Scope

Manage Services is the primary commercial editor. Review & Rating uses the
existing ReviewPlan endpoints and service identity; Safar Suraksha continues to
use its existing provider-linked plan pricing PATCH. Existing standalone
Plans & Pricing and Plans & Services modules remain available.

- A successful empty Review plan fetch opens a blank inline creation form for
  administrators or staff with the existing pricing permission.
- New plans require an explicit name, selling price, cost, GST and validity.
  Active is unchecked by default; saving does not activate the service or
  enable purchases/integrations. Zero cost and zero GST must be entered explicitly.
- Use Create plan to persist a draft; Save changes alone cannot create a plan.
  After creating a plan, the same editor reloads the canonical list, selects the
  returned ID, and allows another plan or an existing plan to be edited.
- The inline save validates the response and refreshes the selected record.
  A failed/ambiguous write or refresh blocks another write until an explicit
  reload, avoiding a blind retry of a potentially successful creation.
- Existing version checks, subscription snapshots, change history, service IDs,
  feature/benefit content and provider mappings are preserved. No permission
  expansion, database migrations, seeding or model changes are included.
- Public offers and checkout continue to read the existing commercial records.
  Mobile purchase implementation remains a separate milestone.

## Verification

Run at the development repository root:

```sh
npm run typecheck
node --import tsx --test tests/admin-services.test.mjs tests/mobile-plan-details.test.mjs tests/service-pricing.test.cjs tests/group-b.test.mjs tests/plan-media.test.cjs
# Requires isolated local MongoDB at 127.0.0.1:27017; tests use uniquely named disposable databases.
node --import tsx --test tests/website.integration.mjs tests/reviews.integration.mjs
npm run build:deploy
# With mobile dependencies installed:
cd apps/mobile && npx tsc --noEmit
```

After deployment, verify the actual admin browser form, commercial fields,
create/add/select/edit, refresh/reopen, history, public visibility and checkout
amounts using explicitly authorized test records. Never exercise live payment or
provider calls merely to check this editor. Production deployment is separate;
build the existing .output and server/dist targets on the production checkout.
