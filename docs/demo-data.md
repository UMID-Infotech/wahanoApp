# Phase 4.2 local data

Run from the repository root with Node 24, MongoDB listening on 127.0.0.1:27017,
and the usual private JWT_SECRET in .env. Stop the existing dev server before
using the same ports. Keep database exports outside the repository.

```powershell
npm run seed:demo
npm run seed:demo:verify
npm run dev:demo
```

Open http://localhost:5173/admin and use the active local admin account. Check
the API startup log for `Database: wahano_demo`. Demo sessions have a separate
signing key. Switching between modes on localhost may require signing in again.
Use Ctrl+C to stop the server before cleaning or switching modes.

```powershell
npm run seed:demo:clean
npm run dev:all
```

Normal development still uses `wahano`. The demo commands target only
`wahano_demo` on loopback and reject NODE_ENV=production. No URI argument is
accepted. Use a private development MongoDB instance, never a tunnel to live data.

## What the seed reads

The seed reads local MongoDB directly. It does not read files from your Downloads
folder. It reuses user and partner IDs, roles, referrals, coupons, account types,
services, FAQs, education content, plan information and historical application
amounts. Legacy collection names are resolved using the existing migration rules.
Rows in the source database are never updated. If the source is empty, set a
private WAHANO_DEMO_PASSWORD of at least 12 characters for the fallback account
admin@example.test. No extra password is needed with an active local admin.

The local demo includes the first active admin's email and existing password hash
for sign-in. Treat the database as private. Other users have synthetic names,
phone numbers, email addresses and randomized inaccessible credentials. Bank
numbers, UPI addresses, identity documents, vendor IDs and payment IDs are
replaced or omitted. Vehicle media locations are placeholders. Do not contact
generated numbers. Demo mode disables configured Lawyered, Razorpay and ImageKit
credentials and the background Lawyered retry worker. Email rows are simulations.

## Relationships and assumptions

- Existing users link to Agent, Coupon, DriverProfile, DriverVehicle and Wallet.
  The seed fills minimum role counts of 10 agents, 20 franchises and 100 drivers.
  Existing partners above these minimums are retained.
- Historical purchases keep their original user references. Missing users are
  counted and reported. No historical application is treated as a newly verified
  sale. Older non-Razorpay payment amounts are archived separately in
  legacy_payment_snapshots with their original provider and application link.
- PaymentTransaction uses integer paise. Legacy application and withdrawal
  amounts remain in rupees. The simulated ledger snapshots tax, vendor cost,
  coupon discount, wallet redemption and commission separately. PaymentRequest
  links to Notification and transaction attempts. Cancelled requests have no charge.
- BusinessRule versions retain historical settings. Demo-only values include
  one coin per ₹100, ₹1 per coin, six months to unlock, six default trial rides,
  a ₹499 monthly review plan and example service costs. They are test fixtures.
- Commission rows reference individual verified, positive partner payments.
  The test dataset crosses the 100-sale threshold in the last complete IST month
  and starts the next month at one. The admin and partner calculation endpoints
  still use their existing logic until the business rules phase.
- CoinBatch records carry separate unlock times. WalletTransaction connects
  each earning or redemption to a batch and payment. Unused coins are the sum
  of remaining balances, with availability determined from unlockAt.
- Each ride uses a trial allocation or a subscription. Completed rides have QR
  hashes. Reviews link uniquely to rides. Passenger details are excluded from
  default Mongoose queries. The fixtures include renewals, extensions, pending
  reviews, flagged reviews and an ongoing ride scenario.
- This phase provides data and models. Existing dashboards display only the
  collections their current endpoints query. New screens and runtime enforcement
  are scheduled separately.

## Repeatability and checks

A second seed verifies the existing snapshot. It does not add another copy.
Verification checks the seed baseline and may flag intentional edits made while
testing. Stop the app and clean before refreshing the snapshot. Cleanup uses
the run token stored in _wahano_demo_runs and leaves untagged rows intact.
If untagged data remains in a target collection, a fresh seed stops to avoid
merging unrelated records. An interrupted run can also be cleaned this way.
Never run seed and cleanup concurrently.

```powershell
node --import tsx --test tests/demo-models.test.mjs
npm run seed:demo:verify
```
