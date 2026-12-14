# Wahano V4 · Cleanup audit

Branch `wahano-01` · Baseline `535d401` · 14 December 2026

## Coverage

The baseline has 737 tracked files. Of these, 172 are under src, 80 are backend source and configuration, 23 are public assets, 10 are root files and 452 are generated deployment files. The scan followed TypeScript imports, TanStack file routes, Express mounts and seed scripts. Manual checks covered JSON paths read through the filesystem, disabled JSX, browser API calls and build configuration. The production database was not queried.

## Removed files

| File | Reason |
| --- | --- |
| homepage.html | Empty placeholder |
| index.html | Old Vite entry referenced a missing main.tsx. TanStack Start renders the document. |
| src/components/dashboard/RoleDashboard.tsx | Unreferenced generic dashboard. Role-specific pages have their own components. |
| src/data/site-config.json | Unreferenced cab booking configuration |
| src/insurance/data/insuranceData.ts | Empty module |
| src/insurance/i18n/deletedinsuranceTranslations.ts | No imports. Active language provider and localized JSON retained. |
| src/services/faqService.ts | Unused client. Safar Suraksha uses insuranceFaqService. Existing public FAQ API retained. |
| src/insurance/sections/HeroSection.tsx | Commented out in the landing page. No other consumers. |
| src/insurance/data/home/hero.json | Only consumed by the disabled hero |
| server/seed/seedCoupons.ts | Obsolete demo data conflicted with the current commission-based schema |
| server/routes/agentRequestRoutes.ts | Unmounted public submission route. The current form uses POST /api/agents/register. |
| src/insurance/get-insured/cashfree.ts | Retired browser checkout |
| server/services/cashfreeService.ts | Retired server integration |

### Runtime changes

- Kept the Razorpay order, signature verification, amount check, capture, duplicate handling and zero-total checkout paths. Removed the alternate gateway settings and types. No historical records were rewritten. Confirm the provider on any legacy payment records before deploying the narrower payment schema.
- Restored the existing admin-only agent request list and follow-up handlers behind the admin guard. These read legacy enquiries. New registrations still follow the separate agent registration flow.
- Restored backend type checking, installed Multer declarations and corrected null handling, driver document types and stale imports. Formatting changes span existing modules. No Education feature changes or dashboard redesign were included.
- Regenerated both tracked build directories to match the source. Keep these in sync for the existing Hostinger deployment.

### Development

Use Node 24 and a local MongoDB instance. Set a local JWT_SECRET in an ignored .env file. Use local test credentials for integrations. Run npm ci and npm run dev:all. The development API listens on port 5000 and uses mongodb://127.0.0.1:27017/wahano. The web development client uses http://localhost:5000. The server and dev:server scripts pass --local even when the environment was copied from production. Standalone seed scripts do not automatically receive this flag. Never run a seed against a production environment.

Production uses NODE_ENV=production and npm run start:server with a configured MONGODB_URI. No production credentials were used during verification.

### Verification

- 15 web and 28 backend TypeScript diagnostics in the baseline with unused-symbol checks and backend checking enabled. Both projects passed after cleanup.
- Clean dependency installation, web build, backend compilation and lint completed. Six Fast Refresh warnings remain.
- An isolated local MongoDB test covered API health, admin access guards, registration validation, plan retrieval, missing payment keys, invalid requests and five rendered web routes.
- A separate run used simulated Razorpay responses for order creation, signature rejection, valid payment, duplicate confirmation and a full-discount order. Live Razorpay, Lawyered, ImageKit and production deployment were outside these tests.

### Retained for review

Seed JSON files, Education categories, API clients needed by an existing route and deployment assets were retained. The following public files have no literal filename reference in the scanned source. URLs can still come from database records or external links. Check usage before deletion.

- `public/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png`
- `public/favicon.svg`
- `public/icons.svg`
- `public/images/hero/logo-wahano.jpeg`
- `public/images/hero/vahano-hero-cab.webp`
- `public/images/sections/night-road-light-trail.webp`
- `public/images/vehicles/hatchback.webp`
- `public/images/vehicles/sedan.webp`
- `public/images/vehicles/suv.webp`
- `public/images/vehicles/tempo.webp`
- `public/insurance/images/hero/hero-background.png`
- `public/insurance/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png`
- `public/logo/logo-wahano.png`
- `public/logo/vahano-logo.png`

### Removed direct dependencies (32)

- `@hookform/resolvers`
- `@radix-ui/react-accordion`
- `@radix-ui/react-aspect-ratio`
- `@radix-ui/react-checkbox`
- `@radix-ui/react-collapsible`
- `@radix-ui/react-context-menu`
- `@radix-ui/react-hover-card`
- `@radix-ui/react-menubar`
- `@radix-ui/react-navigation-menu`
- `@radix-ui/react-popover`
- `@radix-ui/react-progress`
- `@radix-ui/react-radio-group`
- `@radix-ui/react-scroll-area`
- `@radix-ui/react-select`
- `@radix-ui/react-slider`
- `@radix-ui/react-switch`
- `@radix-ui/react-tabs`
- `@radix-ui/react-toggle`
- `@radix-ui/react-toggle-group`
- `@radix-ui/react-tooltip`
- `cmdk`
- `date-fns`
- `embla-carousel-react`
- `input-otp`
- `react-day-picker`
- `react-hook-form`
- `react-resizable-panels`
- `recharts`
- `sonner`
- `tw-animate-css`
- `vaul`
- `zod`
