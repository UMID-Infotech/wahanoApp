import assert from "node:assert/strict";
import { getMonthKey } from "../../server/modules/agents/agentCommission.ts";
export async function verify(db, run) {
  const data = {};
  for (const [name, n] of Object.entries(run.counts)) {
    const rows = await db
      .collection(name)
      .find({ _demoRun: run.token })
      .toArray();
    assert.equal(rows.length, n, name);
    data[name] = rows;
  }
  const index = (name) =>
    new Map(data[name].map((row) => [String(row._id), row]));
  const user = index("users"),
    payments = index("paymenttransactions"),
    wallet = index("wallets"),
    rules = index("businessrules"),
    rides = index("rides"),
    apps = index("safar_suraksha_applications");
  const same = (a, b) => assert.equal(String(a), String(b));
  const role = (id) => user.get(String(id))?.role;
  const count = (r) => data.users.filter((x) => x.role === r).length;
  assert(
    count("driver") >= 100 &&
      count("on_role_agent") >= 10 &&
      count("off_role_agent") >= 20,
  );
  assert.equal(count("driver"), wallet.size);
  for (const a of data.agents)
    assert(["on_role_agent", "off_role_agent"].includes(role(a.user)));
  for (const e of data.callbackenquiries)
    if (e.assignedFranchise)
      assert.equal(role(e.assignedFranchise), "off_role_agent");
  assert.equal(
    [...apps.values()].filter(
      (a) => !role(a.user) && a.applicationNumber.startsWith("LEGACY-"),
    ).length,
    run.legacyOrphans,
  );
  for (const p of payments.values()) {
    assert.equal(role(p.driver), "driver");
    assert.equal(
      p.amountPaise,
      p.pricePaise - p.discountPaise + p.taxPaise - p.walletPaise,
    );
    if (p.application) {
      const a = apps.get(String(p.application));
      same(a.user, p.driver);
      assert.equal(Math.round(a.totalAmount * 100), p.amountPaise);
      if (p.status === "successful")
        assert.equal(a.payment.paymentId, p.paymentId);
    }
    if (p.status === "successful")
      assert(p.verifiedAt && p.paymentId && p.amountPaise > 0);
    else assert(!p.commissionPaise && !p.verifiedAt);
  }
  const commissions = index("commissions"),
    seen = new Map(),
    ordinals = new Map();
  for (const c of commissions.values()) {
    const p = payments.get(String(c.payment)),
      r = rules.get(String(c.rules));
    assert.equal(p.status, "successful");
    same(c.partner, p.partner);
    assert.equal(c.month, getMonthKey(p.verifiedAt));
    const expected =
      role(c.partner) === "on_role_agent"
        ? r.agentPaise
        : c.ordinal > r.target
          ? r.aboveTargetPaise
          : r.franchisePaise;
    assert.equal(c.amountPaise, expected);
    assert.equal(p.commissionPaise, expected);
    seen.set(String(c.payment), c);
    ordinals.set(c.partner + "-" + c.month + "-" + c.ordinal, c.amountPaise);
  }
  for (const p of payments.values())
    assert.equal(
      seen.has(String(p._id)),
      !!p.partner && p.status === "successful",
    );
  const boundary = [...commissions.values()].find((c) => c.ordinal === 101);
  assert(boundary);
  for (const [n, amount] of [
    [99, 20000],
    [100, 20000],
    [101, 30000],
  ])
    assert.equal(
      ordinals.get(boundary.partner + "-" + boundary.month + "-" + n),
      amount,
    );
  const [year, month] = boundary.month.split("-").map(Number);
  assert.equal(
    ordinals.get(
      boundary.partner +
        "-" +
        getMonthKey(new Date(Date.UTC(year, month, 1))) +
        "-1",
    ),
    20000,
  );
  const batches = index("coinbatches"),
    balances = new Map(),
    totals = new Map(),
    redeemed = new Map(),
    credited = new Set();
  for (const t of data.wallettransactions.sort(
    (a, b) => a.createdAt - b.createdAt,
  )) {
    const id = String(t.batch),
      w = String(t.wallet),
      b = batches.get(id),
      p = payments.get(String(t.payment));
    same(t.wallet, b.wallet);
    same(wallet.get(w).driver, p.driver);
    assert.equal(p.status, "successful");
    const credit = t.kind === "credit",
      delta = credit ? t.coins : -t.coins;
    if (credit) {
      same(b.payment, p._id);
      assert(!credited.has(String(p._id)));
      credited.add(String(p._id));
      const r = rules.get(String(b.rules));
      assert.equal(
        b.issued,
        Math.floor(
          (p.amountPaise - (run.walletBasis === "pre-tax" ? p.taxPaise : 0)) /
            r.spendPaise,
        ) * r.coins,
      );
      assert.equal(t.coins, b.issued);
      const from = new Date(+p.verifiedAt + 19800000),
        to = new Date(+b.unlockAt + 19800000);
      assert.equal(
        (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
          to.getUTCMonth() -
          from.getUTCMonth(),
        r.unlockMonths,
      );
      assert.equal(
        to.getUTCDate(),
        Math.min(
          from.getUTCDate(),
          new Date(
            Date.UTC(to.getUTCFullYear(), to.getUTCMonth() + 1, 0),
          ).getUTCDate(),
        ),
      );
    } else {
      assert(b.unlockAt <= t.createdAt);
      redeemed.set(
        String(t.payment),
        (redeemed.get(String(t.payment)) ?? 0) + t.coins * t.coinPaise,
      );
    }
    balances.set(id, (balances.get(id) ?? 0) + delta);
    assert(balances.get(id) >= 0);
    totals.set(w, (totals.get(w) ?? 0) + delta);
  }
  for (const [id, b] of batches) assert.equal(b.remaining, balances.get(id));
  for (const [id, w] of wallet) assert.equal(w.unused, totals.get(id) ?? 0);
  for (const [id, p] of payments)
    assert.equal(p.walletPaise, redeemed.get(id) ?? 0);
  assert(redeemed.size > 0);
  const eligible = new Set(
    data.driverprofiles
      .filter((x) => x.status === "approved" && x.active)
      .map((x) => String(x.driver)),
  );
  const usage = new Map(),
    days = new Map();
  for (const ride of rides.values()) {
    assert(eligible.has(String(ride.driver)));
    if (ride.trial)
      usage.set(String(ride.trial), 1 + (usage.get(String(ride.trial)) ?? 0));
    else {
      const sub = data.driversubscriptions.find((x) =>
        x._id.equals(ride.subscription),
      );
      same(sub.driver, ride.driver);
      assert(sub.startsAt <= ride.startedAt && sub.endsAt > ride.startedAt);
    }
  }
  for (const t of data.trialallocations)
    assert(t.used === usage.get(String(t._id)) && t.used <= t.allocated);
  for (const review of data.reviews) {
    const ride = rides.get(String(review.ride)),
      r = rules.get(String(review.rules));
    assert(ride.qrHash && ride.endedAt <= review.submittedAt);
    same(review.driver, ride.driver);
    assert.equal(
      review.visibleAt - review.submittedAt,
      r.visibilityMinutes * 60000,
    );
    const key = review.driver + "-" + review.dayIST;
    days.set(key, 1 + (days.get(key) ?? 0));
    assert(days.get(key) <= r.dailyReviews);
  }
  for (const req of data.paymentrequests)
    assert(
      data.notifications.some(
        (n) => n.request.equals(req._id) && n.user.equals(req.driver),
      ),
    );
  for (const w of data.withdrawals) {
    const p = [...payments.values()].find((x) =>
      x.application?.equals(w.application),
    );
    same(w.agent, p.partner);
    assert.equal(w.amount * 100, p.commissionPaise);
  }
  console.log(run.counts);
  console.log(
    "Verified demo data. Unmatched original application references:",
    run.legacyOrphans,
  );
}
