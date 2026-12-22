import test from "node:test";
import assert from "node:assert/strict";
import { build } from "vite";

test("browser build ignores a stale localhost API setting for all portals", async (t) => {
  const entry = "apps/web/src/shared/api/api.ts";
  const { output } = await build({
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify("http://localhost:5000"),
    },
    build: { write: false, lib: { entry, formats: ["es"] }, minify: false },
  }).then((result) => (Array.isArray(result) ? result[0] : result));
  const code = output.find((item) => item.isEntry).code;
  assert.doesNotMatch(code, /localhost:5000|127\.0\.0\.1:5000/);
  const { apiRequest, API_BASE_URL } = await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
  assert.equal(API_BASE_URL, "");
  const requests = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    requests.push([path, init.credentials, init.method]);
    return Response.json({ success: true });
  });
  await apiRequest("/api/website");
  await apiRequest("/api/auth/forgot-password", {
    method: "POST",
    body: { email: "test@example.test" },
  });
  assert.deepEqual(requests, [
    ["/api/website", "include", "GET"],
    ["/api/auth/forgot-password", "include", "POST"],
  ]);
});
