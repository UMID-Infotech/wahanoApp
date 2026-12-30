import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("admin payment reporting, linked orders, access and IST boundaries", async (t) => {
  process.argv.push("--demo");
  process.env.JWT_SECRET = randomUUID();
  const db = "payments_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { GlobalTerms } =
    await import("../server/modules/operations/models.ts");
  await GlobalTerms.create({
    _id: 1,
    en: "Synthetic policy",
    publishedBy: new mongoose.Types.ObjectId(),
  });
  const termsAcceptance = { accepted: true, version: 1, locale: "en" };
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: admin } =
    await import("../server/modules/admin/adminRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { checkoutRoutes } =
    await import("../server/modules/finance/requests.ts");
  const { default: driverApi } =
    await import("../server/modules/drivers/driverRoutes.ts");
  const { protect, authorizeRoles } =
    await import("../server/middleware/authMiddleware.ts");
  let orders = 0;
  const mock = checkoutRoutes({
    isRazorpayConfigured: () => true,
    createRazorpayOrder: async ({ amountInPaise }) => ({
      amount: amountInPaise,
      id: "order_mock" + ++orders,
      currency: "INR",
    }),
    isValidPaymentSignature: (_order, _payment, s) => s === "signed",
    captureRazorpayPayment: async (id, amount) => ({
      id,
      order_id: "order_mock1",
      amount,
      currency: "INR",
      status: "authorized",
    }),
    fetchRazorpayPayment: async (id) => ({
      id,
      order_id: "order_mock1",
      currency: "INR",
      amount: id === "pay_wrong" ? 1 : 1055,
      status:
        id === "pay_fail"
          ? "failed"
          : id === "pay_wait"
            ? "authorized"
            : "captured",
    }),
  });
  const server = express()
    .use(express.json(), cookieParser())
    .use("/auth", auth)
    .use("/admin", admin)
    .use("/driver", driverApi)
    .use("/mock", protect, authorizeRoles("driver"), mock)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const password = randomUUID(),
    phone = "9000000001",
    email = "driver@example.test";
  const actor = await User.create({
    name: "Test Admin",
    email: "admin@example.test",
    password,
    role: "admin",
    phone: "9000000002",
  });
  await User.create({
    name: "Test Driver",
    email,
    password,
    role: "driver",
    phone,
  });
  async function request(
    path,
    method = "GET",
    body,
    cookie = "",
    expected = 200,
  ) {
    const res = await fetch(
      "http://127.0.0.1:" + server.address().port + path,
      {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json", cookie },
      },
    );
    const data = await res.json();
    assert.equal(res.status, expected, path + " " + data.message);
    return { ...data, cookie: res.headers.get("set-cookie")?.split(";")[0] };
  }
  const adminCookie = (
    await request("/auth/login", "POST", { email: actor.email, password })
  ).cookie;
  const login = async () =>
    (await request("/auth/login-mobile", "POST", { phone, password })).cookie;
  const old = await login();
  const url = "/admin/payments";
  const get = (path = "", expected = 200) =>
    request(url + path, "GET", undefined, adminCookie, expected);
  await request(url, "GET", undefined, old, 403);
  await User.create({
    name: "Desk",
    email: "desk@example.test",
    password,
    role: "sub_admin",
    reviewPermissions: ["reviews"],
  });
  const staff = await request("/auth/login", "POST", {
    email: "desk@example.test",
    password,
  });
  await request(url, "GET", undefined, staff.cookie, 403);
  await request("/admin/business/costs", "GET", undefined, staff.cookie, 403);
  const { Payment } = await import("../server/modules/finance/models.ts");
  const { Checkout } = await import("../server/modules/finance/wallet.ts");
  const { default: Application } =
    await import("../server/modules/safar-suraksha/SafarSurakshaApplication.ts");
  const driver = (await User.findOne({ email }))._id,
    oid = () => new mongoose.Types.ObjectId();
  const createdAt = new Date("2026-12-15T18:30:00Z");
  const application = oid();
  const base = {
    createdAt,
    source: "direct",
    driver,
    amountPaise: 12345,
    pricePaise: 13345,
    discountPaise: 500,
    walletPaise: 500,
    taxPaise: 0,
    commissionPaise: 0,
  };
  await Payment.collection.insertMany([
    {
      ...base,
      application,
      status: "successful",
      orderId: "order_a",
      paymentId: "pay_a",
      verifiedAt: createdAt,
    },
    {
      ...base,
      subscription: oid(),
      status: "free",
      orderId: "free_1",
      amountPaise: 0,
      discountPaise: 12845,
    },
    {
      ...base,
      subscription: oid(),
      status: "successful",
      orderId: "missing_evidence",
      paymentId: "pay_x",
    },
    { ...base, subscription: oid(), status: "pending", orderId: "waiting" },
  ]);
  const snapshot = {
    driver: { name: "Test Driver", phone },
    plan: { name: "Plan" },
    user: driver,
    status: "confirmed",
    totalAmount: 123.45,
    createdAt,
    payment: {
      paidAt: createdAt,
      amount: 123.45,
      paymentId: "pay_a",
      orderId: "order_a",
    },
  };
  await Application.collection.insertMany([
    { ...snapshot, _id: application, applicationNumber: "A" },
    {
      ...snapshot,
      applicationNumber: "B",
      createdAt: new Date(+createdAt - 1),
      payment: { ...snapshot.payment, paymentId: "legacy", orderId: "old" },
    },
  ]);
  await Checkout.collection.insertMany(
    ["dismissed", "failed", "unverified"].map((outcome, i) => ({
      driver,
      createdAt,
      total: 100,
      discount: 0,
      gst: 0,
      outcome,
      state: "cancelled",
      orderId: "attempt" + i,
      reportToken: "never-share",
    })),
  );
  const business = (path = "", expected = 200, cookie = adminCookie) =>
    request("/admin/business" + path, "GET", undefined, cookie, expected);
  await t.test(
    "Business reports use IST verification, distinct buyers and verified plan amounts",
    async () => {
      const report = await business();
      assert.equal(report.totals.collection, 24690);
      assert.equal(report.totals.customers, 1);
      assert.equal(report.totals.orders, 3);
      assert.equal(report.totals.gross, null);
      assert.equal(report.totals.missing, 3);
      assert.equal(report.byService.length, 2);
      assert.equal(report.states.unverified, 2);
      assert.equal(
        (await business("?from=2026-12-16&to=2026-12-16")).totals.collection,
        24690,
      );
      assert.equal((await business("?service=REVIEW_RATING")).totals.orders, 1);
      assert.equal((await business("?status=failed")).totals.revenue, 0);
      assert.equal(
        (await business("/export?status=successful")).transactions.length,
        2,
      );
      await business("?from=2026-02-31", 400);
      await business("?service=BAD", 400);
      await business("", 403, staff.cookie);
    },
  );
  await t.test(
    "Profit uses paise, deducts discounts once, and retains zero-price costs",
    async () => {
      const { metrics } = await import("../server/modules/admin/business.ts");
      const row = {
        status: "successful",
        driver: "one",
        price: 10000,
        discount: 500,
        wallet: 500,
        tax: 1000,
        amount: 10000,
        cost: 6500,
        commission: 700,
      };
      const m = metrics([row, { ...row, status: "failed" }], true);
      assert.deepEqual(
        [m.revenue, m.gross, m.margin, m.pending, m.paid],
        [10000, 2500, 25, 700, 0],
      );
      const free = metrics(
        [{ ...row, status: "free", discount: 9500, amount: 0 }],
        true,
      );
      assert.equal(free.gross, -6500);
      assert.equal(free.margin, null);
      assert.equal(metrics([row], false).gross, undefined);
    },
  );
  const all = await get();
  assert.equal(all.total, 8);
  assert.equal(all.collected, 24690);
  assert.equal(JSON.stringify(all).includes("never-share"), false);
  assert.deepEqual(all.counts, {
    successful: 2,
    free: 1,
    failed: 1,
    cancelled: 1,
    pending: 1,
    unverified: 2,
  });
  assert.equal(
    (await get("/summary?from=2026-12-16&to=2026-12-16")).collected,
    12345,
  );
  assert.equal((await get("?service=REVIEW_RATING")).total, 3);
  assert.equal((await get("/customer/" + driver)).total, 8);
  assert.equal((await get("/customer/" + actor.id)).total, 0);
  const hit = await get("?q=PAY_A");
  assert.equal(hit.total, 1);
  assert.equal((await get("/" + hit.rows[0].id)).wallet, 500);
  await get("?from=2026-02-31", 400);
  await get("?status=other", 400);
  await get("/bad", 404);
  assert.equal(await Payment.countDocuments(), 4);
  assert.equal((await get("?q=pay_a")).totals.wallet, 500);
  assert.equal((await get("?q=pay_a")).totals.discount, 500);
  assert.equal((await get("?status=failed")).totals.wallet, 0);
  await t.test(
    "wallet and withdrawal aggregates exclude banking details",
    async () => {
      const { Batch, Ledger } =
        await import("../server/modules/finance/models.ts");
      const { default: Withdrawal } =
        await import("../server/modules/withdrawals/Withdrawal.ts");
      await Batch.collection.insertOne({
        remaining: 7,
        payment: oid(),
        unlockAt: new Date(Date.now() + 864000),
      });
      await Ledger.collection.insertMany([
        { kind: "credit", coins: 10, payment: oid() },
        { kind: "redeem", coins: 3, payment: oid() },
      ]);
      await Withdrawal.collection.insertOne({
        status: "paid",
        amount: 122.35,
        account: { holderName: "never-export" },
      });
      const balances = await get("/balances");
      assert.deepEqual(
        [
          balances.issued,
          balances.redeemed,
          balances.locked,
          balances.outstanding,
        ],
        [10, 3, 7, 7],
      );
      assert.equal(balances.withdrawals[0].amount, 12235);
      assert.ok(!JSON.stringify(balances).includes("never-export"));
    },
  );
  await t.test(
    "request creation, access, capture evidence, retry, notifications and cancellation",
    async () => {
      const { baseline } = await import("../server/modules/rules/rules.ts");
      const { default: Service } =
        await import("../server/modules/services/Service.ts");
      const { Request: Bill } =
        await import("../server/modules/finance/models.ts");
      await baseline();
      const service = await Service.create({
        name: "Review",
        code: "REVIEW_RATING",
        slug: "review",
        isActive: true,
      });
      const path = "/admin/payment-requests";
      const post = (body, expected = 200) =>
        request(path, "POST", body, adminCookie, expected);
      const input = {
        purpose: "Service charge",
        instructions: "Check amount",
        service: service.id,
        driver,
        amountPaise: 1055,
        costPaise: 555,
        marginPaise: 500,
        marginRate: 0,
        requestKey: randomUUID(),
      };
      await post({ ...input, amountPaise: 0 }, 400);
      await post({ ...input, driver: actor.id }, 409);
      const created = await post(input);
      assert.equal((await post(input)).id, created.id);
      await post({ ...input, amountPaise: 200 }, 400);
      await post(
        { ...input, amountPaise: 200, costPaise: 0, marginPaise: 200 },
        409,
      );
      const other = await User.create({
        role: "driver",
        name: "Other",
        email: "other@example.test",
        phone: "9000000005",
        password,
      });
      const otherCookie = (
        await request("/auth/login-mobile", "POST", {
          phone: other.phone,
          password,
        })
      ).cookie;
      const mine = "/driver/payment-requests";
      assert.equal(
        (await request(mine, "GET", undefined, otherCookie)).rows.length,
        0,
      );
      await request(
        mine + "/" + created.id + "/order",
        "POST",
        { termsAcceptance },
        old,
        503,
      );
      const inbox = await request(mine, "GET", undefined, old);
      assert.equal(inbox.notifications[0].request, created.id);
      assert.match(
        inbox.notifications[0].body,
        /Review · ₹10.55 · Service charge/,
      );
      const checkout = "/mock/" + created.id;
      await request(
        checkout + "/order",
        "POST",
        { termsAcceptance },
        otherCookie,
        404,
      );
      await request(checkout + "/order", "POST", {}, old, 412);
      await request(
        checkout + "/order",
        "POST",
        { termsAcceptance: { ...termsAcceptance, version: 2 } },
        old,
        412,
      );
      const first = await request(
        checkout + "/order",
        "POST",
        { termsAcceptance },
        old,
      );
      assert.equal(first.amount, 1055);
      assert.equal(
        (await request(checkout + "/order", "POST", { termsAcceptance }, old))
          .orderId,
        first.orderId,
      );
      assert.equal(orders, 1);
      await request(
        path + "/" + created.id + "/cancel",
        "POST",
        {},
        adminCookie,
        409,
      );
      const verify = (
        payment,
        expected = 200,
        cookie = old,
        signature = "signed",
      ) =>
        request(
          checkout + "/verify",
          "POST",
          {
            razorpayOrderId: first.orderId,
            razorpayPaymentId: payment,
            razorpaySignature: signature,
          },
          cookie,
          expected,
        );
      const failure = (payment, expected = 409) =>
        request(
          checkout + "/failure",
          "POST",
          { razorpayOrderId: first.orderId, razorpayPaymentId: payment },
          old,
          expected,
        );
      await failure("pay_ok");
      await failure("pay_wait");
      assert.equal((await Bill.findById(created.id)).status, "pending");
      await verify("pay_ok", 400, old, "bad");
      await verify("pay_ok", 404, otherCookie);
      await verify("pay_wrong", 409);
      await verify("pay_wait", 409);
      assert.equal((await failure("pay_fail", 200)).status, "failed");
      assert.equal(
        (await request(checkout + "/order", "POST", { termsAcceptance }, old))
          .orderId,
        first.orderId,
      );
      assert.equal((await verify("pay_fail")).status, "failed");
      await verify("pay_fail");
      assert.equal(
        (await Bill.findById(created.id)).history.filter(
          (h) => h.paymentId === "pay_fail",
        ).length,
        1,
      );
      const results = await Promise.all([verify("pay_ok"), verify("pay_ok")]);
      assert.ok(results.every((r) => r.status === "paid"));
      await verify("pay_another", 409);
      assert.equal(await Payment.countDocuments({ request: created.id }), 1);
      assert.equal(
        (await Bill.findById(created.id)).history.filter(
          (h) => h.status === "paid",
        ).length,
        1,
      );
      assert.equal((await get("/summary")).collected, 24690 + 1055);
      assert.equal(
        (await request(mine, "GET", undefined, old)).notifications.length,
        3,
      );
      await request(checkout + "/order", "POST", { termsAcceptance }, old, 404);
      await failure("pay_fail");
      const collected = await Payment.findById(created.id);
      assert.equal(collected.walletPaise, 0);
      assert.equal(collected.commissionPaise, 0);
      assert.equal(collected.amountPaise, 1055);
      const paid = (await request(mine, "GET", undefined, old)).rows.find(
        (row) => row._id === created.id,
      );
      assert.equal(paid.driver, String(driver));
      assert.equal(paid.status, "paid");
      assert.equal(paid.history.at(-1).paymentId, "pay_ok");
      const history = await request(
        "/driver/purchase-history",
        "GET",
        undefined,
        old,
      );
      const receipt = history.payments.find((p) => p.id === created.id);
      assert.equal(receipt.plan, input.purpose);
      assert.equal(receipt.paymentId, "pay_ok");
      assert.equal(receipt.amountPaise, input.amountPaise);
      assert.ok(receipt.confirmedAt);
      assert.ok(!history.purchases.some((p) => p.id === created.id));
      const second = await post({ ...input, requestKey: randomUUID() });
      await request(
        path + "/" + second.id + "/cancel",
        "POST",
        {},
        adminCookie,
      );
      await request(
        "/mock/" + second.id + "/order",
        "POST",
        { termsAcceptance },
        old,
        404,
      );
      for (const comingSoon of [false, true]) {
        const code = comingSoon ? "COMING_COLLECTION" : "INACTIVE_COLLECTION";
        const svc = await Service.create({
          name: code,
          code,
          slug: code.toLowerCase().replace("_", "-"),
          isActive: false,
          comingSoon,
          purchaseEnabled: false,
        });
        const options = await request(path, "GET", undefined, adminCookie);
        assert.ok(options.services.some((s) => s._id === svc.id));
        const bill = await post({
          ...input,
          service: svc.id,
          amountPaise: 20000,
          marginPaise: 19445,
          requestKey: randomUUID(),
        });
        const order = await request(
          "/mock/" + bill.id + "/order",
          "POST",
          { termsAcceptance, amountPaise: 1, walletPaise: 500 },
          old,
        );
        assert.equal(order.amount, 20000);
        const accepted = (await Payment.findById(bill.id)).termsAcceptances[0];
        assert.equal(accepted.version, 1);
        assert.equal(accepted.locale, "en");
        assert.ok(accepted.acceptedAt instanceof Date);
        assert.equal((await Payment.findById(bill.id)).walletPaise, 0);
        assert.equal((await Service.findById(svc.id)).isActive, false);
      }
      assert.equal((await Bill.findById(second.id)).status, "cancelled");
    },
  );
  await t.test(
    "finance grants, reports, export isolation and revocation",
    async () => {
      const person = await User.findOne({ email: "desk@example.test" });
      const assign = (reviewPermissions, expected = 200) =>
        request(
          "/admin/users/" + person.id,
          "PUT",
          {
            role: "sub_admin",
            email: person.email,
            status: "active",
            name: person.name,
            reviewPermissions,
          },
          adminCookie,
          expected,
        );
      const signIn = async () =>
        (
          await request("/auth/login", "POST", {
            email: person.email,
            password,
          })
        ).cookie;
      await assign(["profit"], 400);
      await assign(["dashboard"]);
      const viewer = await signIn();
      assert.equal((await business("", 200, viewer)).totals, undefined);
      await business("/export", 403, viewer);
      await assign(["finance", "dashboard"]);
      const reporter = await signIn();
      const restricted = await business("", 200, reporter);
      assert.equal(restricted.totals.gross, undefined);
      assert.equal(restricted.transactions[0].cost, undefined);
      await business("/export", 403, reporter);
      await assign(["finance", "dashboard", "profit", "export"]);
      const output = await business("/export", 200, await signIn());
      assert.equal(output.totals.custom, 1055);
      assert.equal(output.totals.orders, 4);
      assert.equal(output.totals.gross, null);
      await assign(["export"], 400);
      await assign(["finance"]);
      const read = await signIn();
      await request(url, "GET", undefined, read);
      await request(url + "/balances", "GET", undefined, read);
      await request(url + "/export", "GET", undefined, read, 403);
      await request("/admin/payment-requests", "GET", undefined, read, 403);
      await assign(["finance", "requests", "export"]);
      await request(url, "GET", undefined, read, 401);
      const write = await signIn();
      assert.equal(
        (
          await request(
            url + "/export?status=successful",
            "GET",
            undefined,
            write,
          )
        ).rows.length,
        3,
      );
      await request("/admin/payment-requests", "GET", undefined, write);
      await request("/admin/users", "GET", undefined, write, 403);
      await assign([]);
      await request(url, "GET", undefined, write, 401);
    },
  );

  await t.test(
    "Inactive custom service, directory and cross-service wallet attribution",
    async () => {
      const { default: Service } =
        await import("../server/modules/services/Service.ts");
      const { Wallet, Batch, Ledger } =
        await import("../server/modules/finance/models.ts");
      const product = await Service.create({
        name: "Road Assistance",
        code: "ROAD_HELP",
        slug: "road-help",
        isActive: false,
      });
      const review = await Service.findOne({ code: "REVIEW_RATING" });
      const issue = oid(),
        spend = oid(),
        wallet = oid(),
        batch = oid();
      await Payment.collection.insertMany([
        {
          ...base,
          _id: issue,
          service: product._id,
          status: "successful",
          orderId: "issued",
          paymentId: "paid_issued",
          verifiedAt: createdAt,
          costPaise: 3500,
        },
        {
          ...base,
          _id: spend,
          service: review._id,
          status: "successful",
          orderId: "spent",
          paymentId: "paid_spent",
          verifiedAt: createdAt,
          costPaise: 1500,
        },
      ]);
      await Wallet.collection.insertOne({ _id: wallet, driver });
      await Batch.collection.insertOne({
        _id: batch,
        wallet,
        payment: issue,
        createdAt,
        unlockAt: new Date(0),
        issued: 10,
        remaining: 7,
      });
      await Ledger.collection.insertMany([
        { batch, wallet, payment: issue, kind: "credit", coins: 10, createdAt },
        { batch, wallet, payment: spend, kind: "redeem", coins: 3, createdAt },
      ]);
      const scoped = await business("?service=ROAD_HELP");
      assert.deepEqual(scoped.coins, {
        issued: 10,
        redeemed: 0,
        outstanding: 7,
      });
      assert.equal(scoped.transactions[0].service, product.name);
      assert.equal(scoped.totals.gross, 8845);
      assert.equal((await get("?service=ROAD_HELP")).total, 1);
      assert.equal((await get("/balances?serviceId=" + review.id)).redeemed, 3);
      const read = (path) =>
        request("/admin/" + path, "GET", undefined, adminCookie);
      const drivers = await read("driver-directory?service=ROAD_HELP");
      assert.deepEqual(
        drivers.drivers.map((d) => d.id),
        [String(driver)],
      );
      const first = await read("wallets?serviceId=" + product.id),
        second = await read("wallets?serviceId=" + review.id);
      assert.equal(first.accounts[0].unused, 7);
      assert.equal(first.accounts[0].redeemed, 0);
      assert.equal(second.accounts[0].redeemed, 3);
      assert.equal(second.accounts[0].earned, 0);
    },
  );

  await t.test(
    "Admin fills only missing costs, including confirmed zero, with atomic duplicate protection",
    async () => {
      const before = await business();
      const raw = await Application.collection.findOne({
        applicationNumber: "B",
      });
      const route = "/admin/business/costs";
      const read = () => business("/costs");
      const save = (items, expected, extra = {}, filter = "") =>
        request(
          route + filter,
          "POST",
          { items, reason: "Supplier invoice 42", ...extra },
          adminCookie,
          expected,
        );
      await request(route, "POST", {}, old, 403);
      const list = (await read()).missing;
      const item = (reference, paise) => {
        const row = list.find((r) => r.reference === reference);
        assert.ok(row, reference);
        return { ...row, paise };
      };
      const a = item("order_a", 5000),
        b = item("old", 4500),
        free = item("free_1", 0);
      await save([a, a], 409);
      await save([a], 409, {}, "?service=REVIEW_RATING");
      await save([{ ...a, paise: -1 }], 400);
      await save([{ ...a, paise: 2.5 }], 400);
      await save([free], 400);
      assert.equal((await read()).history.length, 0);
      await save([free], 201, { confirmZero: true });
      assert.equal((await business()).totals.gross, null);
      await save([a, free], 409, { confirmZero: true });
      assert.equal((await read()).history.length, 1);
      const concurrent = await Promise.all(
        [1, 2].map(() =>
          fetch("http://127.0.0.1:" + server.address().port + route, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              cookie: adminCookie,
            },
            body: JSON.stringify({ items: [a, b], reason: "Invoice 42" }),
          }),
        ),
      );
      assert.deepEqual(concurrent.map((r) => r.status).sort(), [201, 409]);
      const after = await business();
      assert.equal(after.totals.missing, 0);
      assert.equal(
        after.totals.gross,
        after.totals.revenue - after.totals.cost - after.totals.estimatedTax,
      );
      assert.equal(after.totals.cost, before.totals.cost + 9500);
      assert.equal(after.totals.collection, before.totals.collection);
      assert.equal((await read()).history.length, 3);
      assert.equal((await get("?q=pay_a")).totals.cost, 5000);
      assert.equal(
        (await business("/export")).transactions.find((r) => r.id === "old")
          .cost,
        4500,
      );
      assert.deepEqual(
        await Application.collection.findOne({ applicationNumber: "B" }),
        raw,
      );
      await save([a], 409);
      const originalId = oid();
      await Application.collection.insertOne({
        ...snapshot,
        _id: originalId,
        applicationNumber: "C",
        plan: { name: "Plan", purchaseCostPaise: 3700 },
        payment: {
          ...snapshot.payment,
          orderId: "snapshot-only",
          paymentId: "pay_snapshot",
        },
      });
      await Payment.collection.insertOne({
        ...base,
        application: originalId,
        orderId: "snapshot-only",
        status: "successful",
        paymentId: "pay_snapshot",
        verifiedAt: createdAt,
      });
      const original = (await get("?q=pay_snapshot")).rows[0];
      assert.equal(original.cost, 3700);
      assert.equal(original.costSource, "Original record");
      assert.equal((await read()).missing.length, 0);
      await save(
        [{ key: "a-" + originalId, reference: "snapshot-only", paise: 1200 }],
        409,
      );
    },
  );
});
