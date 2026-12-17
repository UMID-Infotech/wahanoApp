import test from "node:test";
import assert from "node:assert/strict";
import {
  internalPath,
  publicPath,
} from "../apps/web/src/shared/lib/adminPaths.ts";
test("WAHANO admin URLs round-trip without changing service, API or partner paths", () => {
  for (const page of [
    "login",
    "forgot-password",
    "reset-password",
    "dashboard",
    "drivers/123/edit",
    "wahano-safar-suraksha-plans",
  ]) {
    const path = "/wahano/admin/" + page;
    assert.equal(publicPath(internalPath(path + "/")), path);
  }
  assert.equal(internalPath("/wahano-safar-suraksha/login"), "/login");
  assert.equal(publicPath("/login"), "/wahano/admin/login");
  assert.equal(publicPath("/admin/dashboard"), "/wahano/admin/dashboard");
  for (const path of [
    "/",
    "/wahano-safar-suraksha",
    "/wahano-safar-suraksha/agent-login",
    "/services/custom",
    "/api/admin/users",
    "/driver/dashboard",
    "/wahano/administrator",
  ]) {
    assert.equal(internalPath(path), path);
    assert.equal(publicPath(path), path);
  }
});
