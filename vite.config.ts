import { loadEnv } from "vite";
// @lovable.dev/vite-tanstack-config supplies the app plugins:
// TanStack devtools, TanStack Start, React, Tailwind CSS,
// Nitro, VITE_* environment injection, React/TanStack deduplication,
// error logging, and development sandbox configuration.

import { fileURLToPath } from "node:url";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// ---------------------------------------------------------------------------------------------
// ALWAYS build in production mode.
//
// The local .env contains `NODE_ENV=development` (needed by the Express API in server/). Vite also
// reads that file, so `npm run build` compiled every page with React's DEVELOPMENT JSX runtime
// (`jsxDEV`) while the server bundle shipped React's PRODUCTION runtime, which has no `jsxDEV`.
// Result on the live site: "TypeError: jsxDEV is not a function" -> HTTP 500 on every page.
// Forcing production here makes the build correct no matter what .env or the shell says.
// `vite dev` is not affected (only the `build` command is forced).
// ---------------------------------------------------------------------------------------------
if (process.argv.includes("build")) {
  process.env["NODE_ENV"] = "production";
  // Prevent Vite from restoring development mode from the local .env.
  process.env["VITE_USER_NODE_ENV"] = "";
}

const nodePreset = { preset: "node-server", noExternals: true };

const createConfig = defineConfig({
  vite: {
    publicDir: "apps/web/public",
    resolve: {
      tsconfigPaths: true,
      alias: {
        "@theme": fileURLToPath(new URL("./packages/theme", import.meta.url)),
        "@": fileURLToPath(new URL("./apps/web/src", import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: { "/api": "http://127.0.0.1:5000" },
    },
  },
  tanstackStart: {
    srcDirectory: "apps/web/src",
    // Use apps/web/src/server.ts as the TanStack Start server entry.
    server: {
      entry: "server",
    },
  },

  // Build the production frontend server for Node.js hosting on Hostinger.
  // noExternals bundles every dependency (including tslib) INTO the build files. Without it the
  // build imports "tslib" from .output/server/node_modules, a folder most uploads skip, and
  // every website page then fails with HTTP 500 "This page didn't load".
  nitro: nodePreset,
});

// The preset still injects the older resolver. Keep only Vite's native resolver.
export default async function config(env: import("vite").ConfigEnv) {
  const result = await createConfig(env);
  const endpoint = loadEnv(
    env.mode,
    process.cwd(),
    "IMAGEKIT_URL_ENDPOINT",
  )["IMAGEKIT_URL_ENDPOINT"];
  result.define = {
    ...result.define,
    "import.meta.env.IMAGEKIT_URL_ENDPOINT": JSON.stringify(
      endpoint?.trim() || "",
    ),
  };
  result.plugins =
    result.plugins?.filter(
      (plugin) =>
        !(
          plugin &&
          typeof plugin === "object" &&
          "name" in plugin &&
          plugin.name === "vite-tsconfig-paths"
        ),
    ) ?? [];
  return result;
}
