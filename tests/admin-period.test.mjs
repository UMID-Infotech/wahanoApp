import { test } from "node:test";
import assert from "node:assert/strict";
import {
  rangeFor,
  dayIST,
  salesSeries,
  includesDay,
} from "../apps/web/src/features/admin/period.ts";

test("IST boundaries and calendar month rollover", () => {
  const now = Date.parse("2027-01-01T00:00:00+05:30");
  assert.equal(dayIST(now - 1), "2026-12-31");
  assert.deepEqual(rangeFor("previous", now), {
    mode: "previous",
    from: "2026-12-01",
    to: "2026-12-31",
  });
  assert(
    includesDay(new Date(now - 1).toISOString(), rangeFor("yesterday", now)),
  );
  assert(!includesDay(new Date(now).toISOString(), rangeFor("previous", now)));
});
test("sales use paise and retain days with zero sales", () => {
  const rows = [0.1, 0.2].map((totalAmount) => ({
    totalAmount,
    createdAt: "2026-12-02T18:30:00Z",
  }));
  const range = { mode: "custom", from: "2026-12-01", to: "2026-12-03" };
  assert.deepEqual(
    salesSeries(rows, range).map((r) => r.amount),
    [0, 0, 0.3],
  );
  assert.deepEqual(salesSeries([], range), []);
});
