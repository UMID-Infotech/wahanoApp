import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

const { activationStatus } = await tsImport("../server/modules/safar-suraksha/activation.ts", import.meta.url);
const now = new Date("2026-12-01T00:00:00Z");
test("registration alone never confirms coverage", () => {
  for (const status of ["pending", "in_progress", "skipped", "failed", "synced"]) {
    assert.notEqual(activationStatus({ lawyered: { status } }, now), "confirmed");
  }
  assert.equal(activationStatus({}, now), "unknown");
});
test("only active provider evidence allows access", () => {
  const lawyered = { status: "synced", hasSubscription: true };
  assert.equal(activationStatus({ lawyered }, now), "confirmed");
  assert.equal(activationStatus({ lawyered, expiresAt: now }, now), "expired");
  assert.equal(activationStatus({ lawyered, activatedAt: new Date(+now + 10) }, now), "scheduled");
  assert.equal(activationStatus({ lawyered: { ...lawyered, hasSubscription: false }, activatedAt: now }, now), "delayed");
});
