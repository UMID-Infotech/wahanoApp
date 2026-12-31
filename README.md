# Wahano

The repository contains the TanStack Start web app and the Express API. Use Node 24 and npm with a local MongoDB instance. Run commands from the repository root.

## Local development

Install with `npm ci` on a fresh checkout. Set a private `JWT_SECRET` in the untracked `.env` file. Use local test records and sandbox credentials. Leave third-party credentials empty when testing the UI without vendor calls. A configured Lawyered worker can retry existing applications.

```powershell
npm run dev:all
```

Open [the website](http://localhost:5173/) or [admin](http://localhost:5173/admin). Browser requests to /api use the Vite proxy to 127.0.0.1 on port 5000. Server rendering talks to Express directly. The local database is wahano on 127.0.0.1 port 27017. Development ignores hosted database settings.

The startup check reports an occupied port before launching either watcher. Stop your previous session with Ctrl+C. Use the following command to identify a remaining listener.

```powershell
Get-NetTCPConnection -State Listen -LocalPort 5173,5000 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress, LocalPort, OwningProcess
```

For separate terminals use `npm run dev:server` and `npm run dev`. Use [direct health](http://localhost:5000/api/health) and [proxied health](http://localhost:5173/api/health) to isolate startup and proxy issues.

## Project structure

| Directory                                    | Responsibility                                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| apps/web/src/routes                          | TanStack route declarations and page composition. File paths mirror public URLs. Regenerate routeTree.gen.ts via Vite. |
| apps/web/src/features/website/safar-suraksha | Public website sections, translations and plan checkout                                                                |
| apps/web/src/features/admin                  | Admin shell, forms and dashboard API                                                                                   |
| apps/web/src/features/agent                  | Shared agent screens and layout. Each route passes its own role.                                                       |
| apps/web/src/features/driver                 | Driver dashboard, plans, documents and layout                                                                          |
| apps/web/src/shared                          | Shared UI, panel shell, session context, API clients, hooks, types and fallback data                                   |
| server/modules                               | Business modules containing their own models, controllers, routes and domain helpers                                   |
| server/integrations                          | ImageKit, Lawyered and Razorpay clients                                                                                |
| server/config, server/middleware             | Runtime configuration, database bootstrap, authorization and uploads                                                   |
| server/maintenance, server/migrations        | Explicit offline commands. See [migration notes](docs/safar-suraksha-migration.md).                                    |
| apps/web/public                              | Website assets                                                                                                         |
| scripts, tests                               | Development checks and integration tests                                                                               |

Keep role authorization on the server. The admin router mounts protected operations after the admin role check. Keep the common FAQ and service catalogue in their respective modules.

## Checks and builds

```powershell
npm run typecheck
npm run lint
node --import tsx tests/faq.integration.mjs
npm run build:deploy
```

The FAQ test needs local MongoDB and creates a separate disposable database. The deployment build updates the tracked server/dist and .output directories. Commit both with the matching sources. Hosting starts the compiled Express entry via `npm run start:server`. Production reads its own port, origins and database settings.

## Platform folders

Run all existing npm commands from the repository root. The root package, lockfile, Vite and TypeScript configurations, .env, server and deployment output stay in place. Web source and static assets live in apps/web. The website includes its responsive mobile browser layout.

The apps/mobile directory only contains placeholders for screens, navigation, components, services, hooks, context, types, utilities and assets. It has no Expo project, native dependencies, screens or start command. Mobile development is waiting for the revised Figma design.

The packages/contracts and packages/utils folders are reserved for future shared code.

## Shared theme

Edit `packages/theme/colors.ts` to change brand shades, the five banner stops,
surfaces, text, navigation and status colors. The file is platform independent.
Web UI uses Tailwind utilities such as `bg-brand-600`, `text-ink`,
`bg-section` and `bg-success-50`. Use the semantic tokens for checkout and
standalone error pages. The web adapter in `apps/web/src/theme.config.ts`
exposes the palette and assembles gradients at build time. Rebuild for production.
Do not add literal colors or default Tailwind palette classes to components.

Run `node --import tsx --test tests/theme.test.mjs` to check theme usage and
contrast. Uploaded media, thumbnails and the original logo retain their artwork.

## Generated web routes

Edit route files in `apps/web/src/routes`. Git ignores the generated
`apps/web/src/routeTree.gen.ts`. On a fresh checkout, run `npm ci` and
`npm run typecheck` from the root. The pretypecheck hook loads the Vite
configuration to generate the route tree with TanStack Start's type
registration. No running database or dev server is needed for generation.
Use `npm run routes:generate` to refresh the file for the editor.
Vite dev and build also generate it automatically.

When switching from an older branch, stop Vite first. If Git reports
local changes to the generated file, inspect its diff and preserve any
intentional edits in the route sources before restoring just that file
and switching branches. Keep tracking `.output` and `server/dist`.

Generated .output and server/dist are not committed on the cleanup branch. Run `npm run build:deploy` before starting a built server. Database content and settings must be explicitly saved by admins; no catalog, user, company or business-rule seed runs at startup.
