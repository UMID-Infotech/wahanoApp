# ADM-REV-13 — Terms & Conditions Management

Approved 29 December 2026. Development branch: wahano-mobile-14. No release approval.

## Scope

- Existing Admin Terms & Conditions form uses a controlled draft tied to the selected service ID and language. Global service scope cannot retain an out-of-scope service selection. Explicit submit, double-submit lock, and visible save success/error beside the button. Blank/whitespace-only admin submissions are disabled to prevent accidentally clearing terms; no delete action added.
- The existing PUT /api/admin/service-content/:id upserts by service + locale. It verifies the returned persisted record before a successful response. The admin client then fetches the current list from the same admin endpoint, with no-cache semantics, and verifies the returned ID, service, locale and exact content before showing success.
- Below the form, saved terms show service, language, preview, last updated (IST), and Edit. Edit loads the complete text of the existing record; no separate collection or duplication. The existing global service scope applies to the saved list.
- Existing Mongoose ServiceContent model (servicecontents), service IDs, unique compound index, public GET /api/website?channel=mobile and checkout consent remain the same. The mobile app matches the exact service and language. No Company Settings, website public UI, payment backend, production DB or external provider changes.

## Verification

15 admin/unit/component-double tests, 9 isolated local MongoDB integration tests, 53 mobile regressions, web/server TypeScript and build:deploy passed. Build was performed on a disposable source snapshot to preserve unrelated local generated assets. The integration test creates English terms, updates the same persisted ID without duplicates, reads the saved list, reads the existing mobile API and checks that the actual mobile parser resolves the exact English and Hindi content while an absent translation remains unavailable. All records are synthetic in a randomly named disposable database; no Atlas or live payment/provider call.

The exact original failure in the owner's Windows session is not reproduced because that machine/database is not accessible. Local UI/physical Expo confirmation still required. If saving fails on Windows, capture the inline save error, browser Network PUT/GET status and server runtime error; do not share credentials. Verify Expo's API base points to the same local server as the admin Vite proxy.
