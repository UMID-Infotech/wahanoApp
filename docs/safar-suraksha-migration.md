# Safar Suraksha migration

The web module lives in `src/safar-suraksha`. Public pages keep their current entry points at `/`, `/wahano-safar-suraksha`, `/:slug` and `/:slug/apply`. Login stays at `/wahano-safar-suraksha/login`. The checkout component is `checkout/SafarSurakshaCheckout.tsx`. Newly seeded plans use the existing plan artwork and a Buy Plan label.

## API routes

| Previous path | Canonical path |
| --- | --- |
| /api/insurance-plans | /api/safar-suraksha/plans |
| /api/insurance-faqs | /api/safar-suraksha/faqs |
| /api/insurance-applications | /api/safar-suraksha/applications |
| /api/admin/insurance-plans | /api/admin/safar-suraksha/plans |
| /api/admin/insurance-faqs | /api/admin/safar-suraksha/faqs |
| /api/driver/insurance | /api/driver/safar-suraksha |

The Express adapter preserves methods, subpaths, request bodies and query strings for cached clients. Admin and driver routes keep their authentication and role checks. The dashboard returns activeSafarSuraksha and an older field alias during transition. Old bookmarks, section anchors, saved language preferences, existing CTA values and locally hosted image paths have compatibility handling. External Lawyered and Razorpay contracts and legal policy text are unchanged.

## MongoDB

| Model | Previously used | New default |
| --- | --- | --- |
| SafarSurakshaPlan | insuranceplans | safar_suraksha_plans |
| SafarSurakshaApplication | insuranceapplications | safar_suraksha_applications |
| SafarSurakshaFaq | insurancefaqs | safar_suraksha_faqs |

The backend checks collection names before registering these models. It needs permission to list collections. An existing legacy collection is used in place, avoiding a second empty collection. If both names exist for the same model, startup and the migration stop for reconciliation. Driver documents and withdrawals retain their original ObjectId references.

### Optional local conversion

The migration connects only to `mongodb://127.0.0.1:27017/wahano`. It ignores hosted connection strings. A fresh database needs no conversion.

1. Stop the local API and any writers. Back up the local database.
2. Run `npm run migrate:safar-suraksha` to preview names and document counts.
3. Run `npm run migrate:safar-suraksha -- --apply` to rename existing collections. Existing destinations cannot be overwritten.
4. Repeat the preview, then start the application with `npm run dev:all`. Check plans, FAQs, existing purchases and driver documents.

Each rename is separate. After interruption, inspect the preview before rerunning. A completed rename is skipped on subsequent runs. Before rolling back to a legacy-only server, restore the matching backup or reverse the affected collection names offline. No production data migration is included.
