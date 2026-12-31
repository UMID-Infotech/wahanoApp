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

import {
  marginQuote,
  realisedMargin,
  marginInput,
} from "../packages/utils/pricing.js";
import {
  metrics,
  resolveCosts,
  costScreen,
} from "../server/modules/admin/costs.ts";
import mongoose from "mongoose";

test("FINANCE-01: verified receipts, estimated margin tax, commission and custom orders reconcile", () => {
  const orders = [
    [1180000, 200000, 40000],
    [1800000, 200000, 0],
    [0, 50000, 0],
  ].map(([cost, margin, commission], i) => {
    const quote = marginQuote(cost, margin, 18);
    assert.equal(realisedMargin(quote.amount, cost, 18), margin);
    return {
      driver: String(i),
      status: "successful",
      custom: i === 1,
      amount: quote.amount,
      marginRate: 18,
      cost,
      commission,
      discount: 0,
      wallet: 0,
      tax: 0,
    };
  });
  const result = metrics(
    [
      ...orders,
      ...["pending", "cancelled", "failed", "unverified"].map((status) => ({
        ...orders[1],
        status,
      })),
    ],
    true,
  );
  assert.deepEqual(
    [
      result.orders,
      result.revenue,
      result.collection,
      result.custom,
      result.cost,
      result.spread,
      result.estimatedTax,
      result.gross,
      result.afterCommission,
    ],
    [3, 3511000, 3511000, 2036000, 2980000, 531000, 81000, 450000, 410000],
  );
  assert.equal(metrics(orders, false).gross, undefined);
  assert.equal(metrics(orders, false).estimatedTax, undefined);
  assert.equal(
    metrics(
      [{ ...orders[0], amount: 1180000, discount: 200000, wallet: 36000 }],
      true,
    ).gross,
    0,
  );
  assert.equal(
    metrics([{ ...orders[0], amount: 0, status: "free" }], true).gross,
    -1180000,
  );
  assert.equal(
    metrics([{ ...orders[0], amount: 1000000 }], true).estimatedTax,
    0,
  );
  assert.equal(metrics([{ ...orders[1], cost: undefined }], true).gross, null);
});
test("zero cost is explicit, tax inputs are bounded and old invoice prices round-trip", () => {
  for (const args of [
    [undefined, 10, 18],
    [null, 10, 18],
    [-1, 50, 18],
    [0, -1, 0],
    [10, 1, NaN],
    [0, 1, 101],
    [0, 20, 18.005],
    [0, 1.5, 18],
  ])
    assert.equal(marginQuote(...args), undefined);
  assert.equal(marginQuote(0, 50000, 18).amount, 59000);
  assert.equal(marginQuote(10000, 2000, 0).amount, 12000);
  assert.equal(marginInput(1200000, 1180000, 18), "2000");
  assert.equal(marginQuote(1180000, 200000, 18).base, 1200000);
});
test("historical custom payment correction is auditable, keeps original amount and rejects a missing rate", async (t) => {
  const Corrections = mongoose.model("ProcurementCorrection");
  const original = {
    id: "p-1",
    custom: true,
    status: "successful",
    amount: 2000000,
    price: 2000000,
    orderId: "order",
    service: "TEST",
    request: "Challan",
    discount: 0,
    wallet: 0,
    tax: 0,
  };
  const req = {
    user: { _id: "admin", email: "test@example.invalid" },
    method: "POST",
    body: {
      items: [{ key: "p-1", reference: "order", paise: 1800000 }],
      reason: "Invoice 42",
    },
  };
  const res = {
    locals: {},
    status(code) {
      this.code = code;
      return this;
    },
    json() {},
  };
  const batches = [];
  t.mock.method(Corrections, "init", async () => {});
  t.mock.method(Corrections, "create", async (b) => {
    batches.push(b);
    return { id: "1" };
  });
  t.mock.method(Corrections, "find", () => ({
    select: () => ({ lean: async () => batches }),
  }));
  await costScreen(req, res, [original], new Map());
  assert.equal(res.code, 400);
  req.body.items[0].marginRate = 18;
  await costScreen(req, res, [original], new Map());
  assert.equal(res.code, 201);
  assert.equal(batches[0].reason, "Invoice 42");
  const row = { ...original };
  await resolveCosts([row]);
  assert.equal(row.amount, original.amount);
  assert.equal(original.cost, undefined);
  const totals = metrics([row], true);
  assert.equal(totals.gross, 169492);
  assert.equal(totals.estimatedTax, 30508);
  assert.equal(row.costSource, "Correction");
});

test("payment requests validate totals before writing, preserve input costs and keep internal pricing out of driver notifications", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = crypto.randomUUID();
  const { adminRequests } =
    await import("../server/modules/finance/requests.ts");
  const { Request: Bill } = await import("../server/modules/finance/models.ts");
  const { Notification } =
    await import("../server/modules/operations/models.ts");
  const { default: Service } =
    await import("../server/modules/services/Service.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const express = (await import("express")).default;
  const actor = new mongoose.Types.ObjectId();
  const payload = {
    service: "1".repeat(24),
    driver: "2".repeat(24),
    amountPaise: 2036000,
    costPaise: 1800000,
    marginPaise: 200000,
    marginRate: 18,
    purpose: "Challan",
    requestKey: "test-1234567890123",
  };
  let bill, notification;
  t.mock.method(User, "findOne", () => ({ select: async () => ({}) }));
  t.mock.method(Service, "exists", async () => true);
  t.mock.method(Service, "findById", () => ({
    select: () => ({ lean: async () => ({ name: "Test" }) }),
  }));
  t.mock.method(Bill, "findOneAndUpdate", (_, patch) => ({
    orFail: async () => (bill ??= new Bill(patch.$setOnInsert)),
  }));
  t.mock.method(Notification, "updateOne", async (_, patch) => {
    notification = patch.$setOnInsert.body;
  });
  const server = express()
    .use(
      express.json(),
      (req, res, next) => {
        req.user = { _id: actor, role: "admin" };
        next();
      },
      adminRequests,
    )
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const post = async (changes) =>
    fetch("http://127.0.0.1:" + server.address().port + "/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, ...changes }),
    });
  for (const changes of [
    { amountPaise: 1 },
    { costPaise: undefined },
    { marginRate: 123 },
    { marginPaise: -1 },
  ])
    assert.equal((await post(changes)).status, 400);
  assert.equal(bill, undefined);
  const response = await post({});
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(await response.json()).sort(), ["id", "status"]);
  assert.equal(bill.costPaise, 1800000);
  assert.equal(bill.marginRate, 18);
  assert.equal(bill.amountPaise, 2036000);
  assert.match(notification, /20360.00/);
  assert.doesNotMatch(notification, /18000|2000|margin|cost/i);
  assert.equal((await post({})).status, 200);
  assert.equal(
    (await post({ costPaise: 2036000, marginPaise: 0 })).status,
    409,
  );
});
