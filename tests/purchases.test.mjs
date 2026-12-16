import test from "node:test";
import assert from "node:assert/strict";
import { csv } from "../apps/web/src/features/admin/purchases.ts";
import { rangeFor } from "../apps/web/src/features/admin/period.ts";
test("purchase export quotes cells and neutralises spreadsheet formulas", () => {
  const content = csv([
    { name: "=SUM(A1)", plan: 'Safety, "Road"', sync: "pending", total: 154 },
  ]);
  assert.ok(content.includes("'=SUM(A1)"));
  assert.ok(content.includes('"Safety, ""Road"""'));
});
test("week starts on Monday in India", () => {
  const period = rangeFor("thisWeek", Date.parse("2026-12-13T19:00:00Z"));
  assert.equal(period.from, "2026-12-14");
  assert.equal(period.to, "2026-12-14");
});
