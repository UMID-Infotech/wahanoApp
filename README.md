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

| Directory | Responsibility |
| --- | --- |
| src/routes | TanStack route declarations and page composition. File paths mirror public URLs. Regenerate routeTree.gen.ts via Vite. |
| src/features/website/safar-suraksha | Public website sections, translations and plan checkout |
| src/features/admin | Admin shell, forms and dashboard API |
| src/features/agent | Shared agent screens and layout. Each route passes its own role. |
| src/features/driver | Driver dashboard, plans, documents and layout |
| src/shared | Shared UI, panel shell, session context, API clients, hooks, types and fallback data |
| server/modules | Business modules containing their own models, controllers, routes and domain helpers |
| server/integrations | ImageKit, Lawyered and Razorpay clients |
| server/config, server/middleware | Runtime configuration, database bootstrap, authorization and uploads |
| server/seed, server/migrations | Explicit offline commands. See [migration notes](docs/safar-suraksha-migration.md). |
| public | Website assets |
| scripts, tests | Development checks and integration tests |

Keep role authorization on the server. The admin router mounts protected operations after the admin role check. Keep the common FAQ and service catalogue in their respective modules.

## Checks and builds

```powershell
npm run typecheck
npm run lint
node --import tsx tests/faq.integration.mjs
npm run build:deploy
```

The FAQ test needs local MongoDB and creates a separate disposable database. The deployment build updates the tracked server/dist and .output directories. Commit both with the matching sources. Hosting starts the compiled Express entry via `npm run start:server`. Production reads its own port, origins and database settings.

## Mobile planning

Reserve apps/mobile for the future Expo app in this repository. Give it its own navigation and UI. Keep browser-specific and native code separate. Extract transport-independent contracts into packages/contracts when a native consumer is introduced. No Expo dependencies or review workflows are enabled in this phase.
