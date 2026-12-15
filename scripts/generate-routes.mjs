import { access } from "node:fs/promises";
import { resolveConfig } from "vite";

// Run the same TanStack Start configResolved hooks as Vite dev, including
// Start's router type registration, without starting an HTTP server.
await resolveConfig({}, "serve");
await access("apps/web/src/routeTree.gen.ts");
