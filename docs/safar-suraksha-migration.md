# Safar Suraksha migration

The web module lives in `apps/web/src/features/website/safar-suraksha`. Public pages keep their current entry points at `/`, `/wahano-safar-suraksha`, `/:slug` and `/:slug/apply`. Login stays at `/wahano-safar-suraksha/login`. The checkout component is `checkout/SafarSurakshaCheckout.tsx`. Newly seeded plans use the existing plan artwork and a Buy Plan label.

## API routes

| Previous path               | Canonical path                   |
| --------------------------- | -------------------------------- |
| /api/insurance-plans        | /api/safar-suraksha/plans        |
| /api/insurance-faqs         | /api/faqs?service=SAFAR_SURAKSHA |
| /api/insurance-applications | /api/safar-suraksha/applications |
| /api/admin/insurance-plans  | /api/admin/safar-suraksha/plans  |
| /api/admin/insurance-faqs   | /api/admin/safar-suraksha/faqs   |
| /api/driver/insurance       | /api/driver/safar-suraksha       |

The Express adapter preserves methods, subpaths, request bodies and query strings for cached clients. Admin and driver routes keep their authentication and role checks. The dashboard returns activeSafarSuraksha and an older field alias during transition. Old bookmarks, section anchors, saved language preferences, existing CTA values and locally hosted image paths have compatibility handling. External Lawyered and Razorpay contracts and legal policy text are unchanged.

## MongoDB

| Model                    | Previously used       | New default                 |
| ------------------------ | --------------------- | --------------------------- |
| SafarSurakshaPlan        | insuranceplans / safar_suraksha_plans | services_and_plans |
| SafarSurakshaApplication | insuranceapplications | safar_suraksha_applications |

ADM-REV-12: Safar Suraksha plans always use services_and_plans. Empty legacy collections do not block startup; populated legacy plan collections require explicit reconciliation, never a legacy pricing fallback. Application collection selection and conflict protection remain unchanged. Driver documents and withdrawals retain their original ObjectId references.

### Optional local conversion

The migration connects only to `mongodb://127.0.0.1:27017/wahano`. It ignores hosted connection strings. A fresh database needs no conversion.

1. Stop the local API and any writers. Back up the local database.
2. Run `npm run migrate:safar-suraksha` to preview names and document counts.
3. Run `npm run migrate:safar-suraksha -- --apply` to rename a populated legacy plan collection into the canonical collection. An existing empty destination may be replaced; a populated destination or multiple populated sources are refused. Plan bytes, ObjectIds, application records and reference counts are verified before and after. Existing missing historical links are reported, not reconstructed.
4. Repeat the preview, then start the application with `npm run dev:all`. Check plans, FAQs, existing purchases and driver documents.

Each rename is separate. After interruption, inspect the preview before rerunning. A completed rename is skipped on subsequent runs. Before rolling back to a legacy-only server, restore the matching backup or reverse the affected collection names offline. No production data migration is included.

## Shared FAQs (Phase 2.5)

Stop the local API and back up the local database before applying. The FAQ migration only connects to 127.0.0.1:27017/wahano. The Safar Suraksha command handles only plan collection reconciliation; application records are read solely for verification.

Export both Atlas collections using Compass Extended JSON with original ObjectIds. Keep the files outside Git. The folder argument reads wahano.faqs.json and wahano.insurancefaqs.json. Omit the folder to convert only existing local records. Existing insurancefaqs and safar_suraksha_faqs collections remain untouched. An empty export can be represented by [].

```powershell
npm run migrate:faqs -- "D:\Projects\Wahano-Backup"
npm run migrate:faqs -- "D:\Projects\Wahano-Backup" --apply
npm run dev:all
```

Review preview counts first. Conflicting IDs or slugs stop the import. Identical records are skipped. Apply creates the compound unique index before removing the old unique slug index. Writes are sequential. If interrupted, rerun the preview and reconcile any conflicts before applying again. Complete the conversion before serving old data. Only rebuilt sources are supported. Rebuild the frontend and server before deployment and arrange a separate database migration for any hosted environment.

Admin → Website → FAQs manages services and FAQs. General uses a null serviceId. Legacy plain text is copied to each language until translations are edited. Public GET /api/faqs retains the old English response. Use ?localized=true for multilingual general FAQs or ?service=SAFAR_SURAKSHA for one service. The previous service URL is an alias. Inactive services remain editable. Adding a service creates its catalogue entry only.

Run node --import tsx tests/faq.integration.mjs with local MongoDB available. The test uses a temporary randomly named database and an isolated router without the production login middleware.
