import { test } from "node:test";
import assert from "node:assert/strict";
import { series } from "../apps/web/src/features/admin/businessSeries.ts";
const period = { mode: "custom", from: "2026-01-01", to: "2026-01-03" };
const rows = [
  { date: "2025-12-31", source: "agent", gross: 60, revenue: 120 },
  { date: "2026-01-01", source: "agent", gross: -10, revenue: 100 },
  { date: "2026-01-01", source: "direct", gross: null, revenue: 150 },
  { date: "2026-01-03", source: "franchise", gross: 15, revenue: 120 },
];
test("Grouped chart separates prior sales and preserves empty calendar days", () => {
  const { prior, points } = series(rows, period, "revenue");
  assert.equal(prior, 120);
  assert.equal(points.length, 3);
  assert.equal(points[0].values.get("total"), 250);
  assert.equal(points[1].values.size, 0);
  assert.equal(points[2].values.get("franchise"), 120);
});
test("Profit retains negative values and marks missing procurement as incomplete", () => {
  const { points } = series(rows, period, "gross");
  assert.equal(points[0].values.get("agent"), -10);
  assert.equal(points[0].values.get("total"), null);
  assert.equal(
    series(rows, { mode: "all", from: "", to: "" }, "revenue").prior,
    null,
  );
});
