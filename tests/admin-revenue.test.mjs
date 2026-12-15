import test from "node:test";
import assert from "node:assert/strict";
import {
  revenueData,
  priorRange,
} from "../apps/web/src/features/admin/revenue.ts";
import { rangeFor } from "../apps/web/src/features/admin/period.ts";
const now = Date.parse("2026-12-15T10:00:00+05:30");
const sale = {
  createdAt: "2026-12-14T18:30:00Z",
  totalAmount: 2122.82,
  status: "confirmed",
  salesSource: "franchise",
  couponCode: "AGR771",
};
test("IST midnight, source totals, zero hours and prior revenue", () => {
  const data = revenueData(
    [
      sale,
      { ...sale, salesSource: "direct", totalAmount: 0.1 },
      { ...sale, salesSource: "agent", totalAmount: 0.2 },
      { ...sale, status: "pending" },
      { ...sale, status: "cancelled" },
      { ...sale, createdAt: "2026-12-14T18:29:59Z" },
    ],
    rangeFor("today", now),
  );
  assert.equal(data.series.length, 24);
  assert.equal(data.prior, 212282);
  assert.equal(data.count, 3);
  assert.equal(data.applications, 5);
  assert.equal(data.paise, 212312);
  assert.deepEqual(data.series[0].franchise, { paise: 212282, count: 1 });
  assert.equal(data.series[0].total.paise, data.paise);
  assert.equal(data.series[1].total.count, 0);
});
test("empty intervals and calendar comparisons", () => {
  for (const [mode, length] of [
    ["week", 7],
    ["thirty", 30],
    ["year", 12],
    ["month", 15],
    ["yesterday", 24],
    ["previous", 30],
  ])
    assert.equal(revenueData([], rangeFor(mode, now)).series.length, length);
  assert.deepEqual(priorRange(rangeFor("month", Date.parse("2024-03-31"))), {
    from: "2024-02-01",
    to: "2024-02-29",
  });
  assert.deepEqual(priorRange(rangeFor("year", Date.parse("2024-02-29"))), {
    from: "2023-01-01",
    to: "2023-02-28",
  });
  assert.equal(priorRange(rangeFor("all")), null);
});
test("unresolved partner is not direct and custom dates keep empty months", () => {
  const d = revenueData([{ ...sale, salesSource: "unassigned" }], {
    mode: "custom",
    from: "2026-10-30",
    to: "2027-01-03",
  });
  assert.equal(d.series.length, 4);
  assert.equal(d.unknown, true);
  assert.equal(d.series[2].direct.count, 0);
  assert.equal(d.series[2].unassigned.count, 1);
});
