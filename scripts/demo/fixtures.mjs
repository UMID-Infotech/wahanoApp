import { randomUUID, createHash } from "node:crypto";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import User from "../../server/modules/users/User.ts";
import AgentAccount from "../../server/modules/agents/AgentAccount.ts";
import Agent from "../../server/modules/agents/Agent.ts";
import Coupon from "../../server/modules/coupons/Coupon.ts";
import Application from "../../server/modules/safar-suraksha/SafarSurakshaApplication.ts";
import SafarPlan from "../../server/modules/safar-suraksha/SafarSurakshaPlan.ts";
import Withdrawal from "../../server/modules/withdrawals/Withdrawal.ts";
import Enquiry from "../../server/modules/enquiries/CallbackEnquiry.ts";
import Service from "../../server/modules/services/Service.ts";
import { getMonthKey } from "../../server/modules/agents/agentCommission.ts";
import {
  Rules,
  Activity,
  Login,
  Restriction,
  Vehicle,
  Profile,
  Verification,
  Complaint,
  Banner,
  Content,
  Email,
  Notification,
} from "../../server/modules/operations/models.ts";
import {
  Wallet,
  Ledger,
  Batch,
  Commission,
  Payment,
  Request,
} from "../../server/modules/finance/models.ts";
import {
  Plan,
  Subscription,
  Ride,
  Review,
  Trial,
} from "../../server/modules/reviews/models.ts";
const oid = () => new Types.ObjectId();
const day = 86400000,
  ist = 19800000;
const localText = (en) => ({ en, hi: en, hinglish: en });
const phone = (i) => String(9000000000 + i);
const cities = ["Noida", "Delhi", "Ghaziabad", "Gurugram", "Faridabad"];
export async function generate(source, names) {
  const tables = new Map(),
    models = new Set();
  const now = Date.now(),
    ago = (n) => new Date(now - n * day);
  const today = new Date(now + ist);
  // Use the previous full IST month so this works on the first of a month too.
  const lastMonth = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1, 4, 30) - ist,
  );
  function store(name, row) {
    if (!tables.has(name)) tables.set(name, []);
    tables.get(name).push(row);
    return row;
  }
  async function add(Model, data, at = ago(0)) {
    models.add(Model);
    const doc = new Model({ ...data, createdAt: at, updatedAt: at });
    await doc.validate();
    return store(Model.collection.name, doc.toObject());
  }
  const read = (name, filter = {}, projection = {}) =>
    source
      .collection(name)
      .find(filter, { projection })
      .sort({ _id: 1 })
      .toArray();
  const users = await read(
    "users",
    { role: { $in: ["on_role_agent", "off_role_agent", "driver"] } },
    { role: 1, status: 1, createdAt: 1, referredBy: 1 },
  );
  const admin = await source
    .collection("users")
    .findOne(
      { role: "admin", status: "active" },
      { projection: { email: 1, password: 1 } },
    );
  if (!admin)
    assert(
      process.env.WAHANO_DEMO_PASSWORD?.length >= 12,
      "Set WAHANO_DEMO_PASSWORD (12+ characters) for a blank local installation.",
    );
  const actor = await add(
    User,
    {
      _id: admin?._id ?? oid(),
      role: "admin",
      status: "active",
      name: "Demo Administrator",
      email: admin?.email ?? "admin@example.test",
      password:
        admin?.password ??
        (await bcrypt.hash(process.env.WAHANO_DEMO_PASSWORD, 10)),
    },
    ago(600),
  );
  const password = await bcrypt.hash(randomUUID(), 10);
  const roles = { on_role_agent: [], off_role_agent: [], driver: [] };
  const agents = await read("agents", {}, { user: 1, city: 1, state: 1 });
  const coupons = await read("coupons");
  const referrals = new Map();
  let seq = 0;
  for (const [role, target] of Object.entries({
    on_role_agent: 10,
    off_role_agent: 20,
    driver: 100,
  })) {
    const rows = users.filter((u) => u.role === role);
    for (let i = 0; i < Math.max(rows.length, target); i++) {
      const old = rows[i],
        id = old?._id ?? oid();
      const name =
        ["Aman", "Kiran", "Neha", "Vijay", "Deepak", "Anjali"][i % 6] +
        " Demo " +
        ++seq;
      const u = await add(
        User,
        {
          _id: id,
          role,
          name,
          email: "user" + seq + "@example.test",
          phone: phone(seq),
          status:
            old?.status ??
            (role === "driver" && i >= 95 ? "inactive" : "active"),
          password,
          referredBy: old?.referredBy ?? null,
          driverProfile:
            role === "driver"
              ? {
                  isVerified: i < 90,
                  vehicleNumber: "UP16DM" + (1000 + i),
                  licenseNumber: "UP16DEMO" + (10000 + i),
                }
              : undefined,
        },
        ago(540 - (i % 75)),
      );
      roles[role].push(u);
      if (role === "driver") continue;
      const a = agents.find((a) => id.equals(a.user));
      await add(
        Agent,
        {
          _id: a?._id ?? oid(),
          user: id,
          message: "Demo partner registration",
          state: a?.state || "Uttar Pradesh",
          city: a?.city || cities[i % 5],
        },
        u.createdAt,
      );
      const existing = coupons.filter((c) => id.equals(c.agent));
      if (!existing.some((c) => c.status === "active"))
        existing.push({
          agent: id,
          code: "DEMO" + seq,
          commissionAmount: 50,
          status: "active",
        });
      for (const c of existing) {
        const saved = await add(Coupon, c, c.createdAt ?? u.createdAt);
        if (saved.status === "active") referrals.set(String(id), saved);
      }
    }
  }
  for (const account of await read(
    "agentaccounts",
    {},
    { agent: 1, type: 1, isActive: 1 },
  )) {
    const owner = [...roles.on_role_agent, ...roles.off_role_agent].find((u) =>
      u._id.equals(account.agent),
    );
    if (owner)
      await add(AgentAccount, {
        ...account,
        holderName: owner.name,
        ...(account.type === "bank"
          ? {
              accountNumber: "0000000000",
              bankName: "Demo Bank",
              ifsc: "DEMO0000000",
            }
          : { upiId: "demo@example.test" }),
      });
  }
  for (const c of coupons.filter((c) => !c.agent))
    await add(Coupon, c, c.createdAt);
  const services = [];
  for (const d of [
    {
      code: "SAFAR_SURAKSHA",
      name: "Wahano Safar Suraksha",
      slug: "wahano-safar-suraksha",
      serviceType: "third_party",
      isActive: true,
      displayOrder: 1,
    },
    {
      code: "REVIEW_RATING",
      name: "Wahano Review & Rating",
      slug: "wahano-review-rating",
      serviceType: "wahano",
      isActive: false,
      displayOrder: 2,
    },
  ]) {
    const old = await source.collection("services").findOne({ code: d.code });
    services.push(
      (await add(Service, old ?? d, old?.createdAt ?? ago(600)))._id,
    );
  }
  const [safar, review] = services;
  for (const name of ["faqs", "educationvideos"])
    for (const record of await read(name)) store(name, record);
  const plans = await read(names.plans);
  if (!plans.length)
    plans.push({
      slug: "demo-cover",
      status: "active",
      name: localText("Demo cover"),
      provider: { name: "Demo" },
      tagline: localText("Road support"),
      audience: localText("Drivers"),
      summary: localText("Driver assistance"),
      image: { card: "/favicon.png" },
      price: { amount: 1999, gstPercent: 18 },
      validityDays: 365,
      purchaseCostPaise: 95000,
      highlights: [{ icon: "shield", text: localText("Assistance") }],
      benefits: [],
      ctas: {
        explore: { label: localText("Explore") },
        purchase: { label: localText("Buy") },
      },
    });
  for (const p of plans) await add(SafarPlan, p, p.createdAt ?? ago(600));
  const plan = tables
    .get(SafarPlan.collection.name)
    .find((p) => p.status === "active" && p.price.amount > 0);
  assert(plan, "An active paid Safar plan is required");
  const drivers = roles.driver.sort(
    (a, b) => Number(b.status === "active") - Number(a.status === "active"),
  );
  const partners = [...roles.off_role_agent, ...roles.on_role_agent].filter(
    (u) => u.status === "active",
  );
  const franchise = partners.find((u) => u.role === "off_role_agent");
  const agent = partners.find((u) => u.role === "on_role_agent");
  assert(franchise && agent);
  // Retain application relationships and amounts but never copy identity documents or vendor IDs.
  let legacyOrphans = 0;
  for (const a of await read(names.applications)) {
    const u = drivers.find((d) => d._id.equals(a.user));
    if (!u) legacyOrphans++;
    const key = "LEGACY-" + a._id;
    const copy = {
      ...a,
      applicationNumber: key,
      driver: {
        name: u?.name ?? "Unlinked legacy driver",
        email: u?.email ?? "unlinked@example.test",
        phone: u?.phone ?? phone(9999),
      },
      payment: a.payment
        ? { ...a.payment, orderId: key, paymentId: key }
        : null,
      lawyered: { status: a.lawyered?.status ?? "pending" },
    };
    if (copy.payment && copy.payment.provider !== "razorpay") {
      const historical = copy.payment;
      copy.payment = null;
      const archived = await add(Application, copy, a.createdAt);
      // Preserve a sanitized, historical snapshot outside the live Razorpay ledger.
      store("legacy_payment_snapshots", {
        _id: oid(),
        application: archived._id,
        provider: historical.provider,
        amount: historical.amount,
        paidAt: historical.paidAt,
      });
    } else await add(Application, copy, a.createdAt);
  }
  const settings = {
    agentPaise: 10000,
    franchisePaise: 20000,
    target: 100,
    aboveTargetPaise: 30000,
    bonusTarget: 0,
    bonusPaise: 0,
    spendPaise: 10000,
    coins: 1,
    coinPaise: 100,
    unlockMonths: 6,
    dailyReviews: 1,
    visibilityMinutes: 30,
    trialRides: 6,
  };
  await add(
    Rules,
    {
      ...settings,
      version: 1,
      effectiveAt: ago(550),
      trialRides: 5,
      changedBy: actor._id,
    },
    ago(550),
  );
  const rule = await add(
    Rules,
    { ...settings, version: 2, effectiveAt: ago(450), changedBy: actor._id },
    ago(450),
  );
  const rules = rule._id;
  await add(
    Activity,
    {
      actor: actor._id,
      module: "rules",
      action: "Trial allocation updated",
      subjectId: rules,
      at: ago(450),
    },
    ago(450),
  );
  await add(
    Login,
    { user: actor._id, platform: "web", result: "success", at: ago(1) },
    ago(1),
  );
  await add(Email, {
    recipient: "admin@example.test",
    event: "weekly-summary",
    status: "simulated",
  });
  await add(Restriction, {
    phone: phone(9998),
    blocked: true,
    reason: "Local OTP restriction test",
    changedBy: actor._id,
  });
  for (const service of services) {
    const isSafar = service === safar;
    await add(Banner, {
      service,
      title: isSafar ? "Driver assistance" : "Passenger feedback",
      image: "/favicon.png",
      active: true,
      order: 1,
    });
    await add(Content, {
      service,
      locale: "en",
      instructions: "Select a plan and confirm your details.",
      terms: "Demo terms for local use only.",
      features: [isSafar ? "Roadside assistance" : "Ride ratings"],
      validDays: isSafar ? 365 : 30,
      pricePaise: isSafar ? Math.round(plan.price.amount * 100) : 49900,
      costPaise: isSafar ? 95000 : 5000,
    });
  }
  const wallets = [],
    vehicles = [];
  for (const [i, u] of drivers.entries()) {
    const driver = u._id;
    wallets.push(await add(Wallet, { driver, unused: 0 }, ago(410)));
    const vehicle = await add(
      Vehicle,
      {
        driver,
        registration: u.driverProfile.vehicleNumber,
        category: i % 2 ? "sedan" : "suv",
        make: i % 2 ? "Dzire" : "Ertiga",
        ...Object.fromEntries(
          ["front", "rear", "left", "right", "video"].map((k) => [
            k,
            "demo://vehicle/" + i + "/" + k,
          ]),
        ),
      },
      ago(410),
    );
    vehicles.push(vehicle._id);
    const status =
      i < 90 ? "approved" : ["pending", "rejected", "resubmitted"][i % 3];
    const profile = await add(
      Profile,
      {
        driver,
        vehicle: vehicle._id,
        licence: u.driverProfile.licenseNumber,
        validUntil: ago(-365),
        status,
        active: u.status === "active",
      },
      ago(410),
    );
    if (status !== "pending")
      await add(
        Verification,
        {
          profile: profile._id,
          reviewer: actor._id,
          method: i % 2 ? "phone" : "video",
          decision: status === "approved" ? "approved" : "rejected",
          remarks: status === "approved" ? "" : "Please submit a clearer image",
          at: ago(409),
        },
        ago(409),
      );
    if (i < 100)
      await add(
        Enquiry,
        {
          name: u.name,
          phone: u.phone,
          status: i % 2 ? "connected" : "new",
          assignedFranchise:
            i % 3
              ? roles.off_role_agent[i % roles.off_role_agent.length]._id
              : null,
          comment: i % 2 ? "Requested plan details" : "",
        },
        ago(i % 30),
      );
    if (i < 30) {
      const states = [
        "Open",
        "Under Review",
        "In Progress",
        "Resolved",
        "Closed",
      ].slice(0, 1 + (i % 5));
      await add(
        Complaint,
        {
          driver,
          service: i % 2 ? safar : review,
          description: i % 2 ? "Plan activation pending" : "Review not visible",
          status: states.at(-1),
          resolution: i % 5 >= 3 ? "Support confirmed the update" : "",
          history: states.map((status, j) => ({
            status,
            at: ago(i + 5 - j),
            by: j ? actor._id : driver,
          })),
        },
        ago(i + 5),
      );
    }
  }
  const counters = new Map(),
    batches = drivers.map(() => []);
  let serial = 0,
    withdrawals = 0;
  async function purchase(
    i,
    at,
    service,
    pricePaise,
    discountPaise,
    status,
    partner = null,
    links = {},
  ) {
    const u = drivers[i],
      driver = u._id,
      wallet = wallets[i],
      id = oid(),
      key = "DEMO-" + ++serial;
    const paid = status === "successful",
      isSafar = service === safar;
    const source = !partner
      ? "direct"
      : partner.role === "on_role_agent"
        ? "agent"
        : "franchise";
    const month = getMonthKey(at),
      counter = month + partner?._id;
    let ordinal = 0,
      commissionPaise = 0;
    if (partner && paid) {
      ordinal = (counters.get(counter) ?? 0) + 1;
      counters.set(counter, ordinal);
      commissionPaise =
        source === "agent"
          ? rule.agentPaise
          : ordinal > rule.target
            ? rule.aboveTargetPaise
            : rule.franchisePaise;
    }
    const net = pricePaise - discountPaise;
    let walletPaise = 0;
    async function move(batch, kind, coins) {
      await add(
        Ledger,
        {
          wallet: wallet._id,
          batch: batch._id,
          payment: id,
          kind,
          coins,
          coinPaise: rule.coinPaise,
        },
        at,
      );
      wallet.unused += kind === "credit" ? coins : -coins;
    }
    if (paid)
      for (const b of batches[i]) {
        if (b.unlockAt > at || !b.remaining) continue;
        const coins = Math.min(
          b.remaining,
          Math.floor((net - walletPaise) / rule.coinPaise),
        );
        if (!coins) break;
        b.remaining -= coins;
        walletPaise += coins * rule.coinPaise;
        await move(b, "redeem", coins);
      }
    const taxable = net - walletPaise;
    const taxPaise = isSafar
      ? Math.round((taxable * plan.price.gstPercent) / 100)
      : 0;
    const amountPaise = taxable + taxPaise;
    assert(!paid || amountPaise > 0);
    const orderId = "order_" + key,
      paymentId = paid ? "pay_" + key : undefined;
    if (isSafar) {
      const c = partner ? referrals.get(String(partner._id)) : null;
      const app = await add(
        Application,
        {
          applicationNumber: key,
          user: driver,
          driver: {
            name: u.name,
            firstName: u.name.split(" ")[0],
            lastName: "Demo",
            email: u.email,
            phone: u.phone,
          },
          plan: {
            planId: plan._id,
            slug: plan.slug,
            name: plan.name.en,
            providerName: plan.provider.name,
            priceAmount: pricePaise / 100,
            pricePeriod: plan.price.period ?? "fixed",
            validityDays: plan.validityDays,
          },
          coupon: c
            ? {
                code: c.code,
                couponId: c._id,
                agent: partner._id,
                commissionAmount: commissionPaise / 100,
                discountAmount: discountPaise / 100,
              }
            : null,
          payment: paid
            ? {
                provider: "razorpay",
                orderId,
                paymentId,
                amount: amountPaise / 100,
                paidAt: at,
              }
            : null,
          walletDiscountPaise: walletPaise,
          activatedAt: paid && serial % 3 === 0 ? at : undefined,
          expiresAt:
            paid && serial % 3 === 0 ? new Date(+at + 365 * day) : undefined,
          subtotalAmount: pricePaise / 100,
          gstPercent: plan.price.gstPercent,
          gstAmount: taxPaise / 100,
          totalAmount: amountPaise / 100,
          status:
            paid || status === "free"
              ? "confirmed"
              : status === "failed"
                ? "cancelled"
                : "pending",
          lawyered: {
            status: paid
              ? ["synced", "pending", "failed"][serial % 3]
              : "skipped",
            syncedAt: paid && serial % 3 === 0 ? at : null,
          },
        },
        at,
      );
      links.application = app._id;
    }
    await add(
      Payment,
      {
        _id: id,
        driver,
        service,
        rules,
        source,
        partner: partner?._id,
        ...links,
        orderId,
        paymentId,
        status,
        verifiedAt: paid ? at : undefined,
        gateway: "razorpay",
        pricePaise,
        discountPaise,
        taxPaise,
        walletPaise,
        amountPaise,
        costPaise: isSafar ? 95000 : 5000,
        commissionPaise,
      },
      at,
    );
    if (commissionPaise) {
      let withdrawal,
        settled = false;
      if (withdrawals < 30) {
        const state = ["pending", "paid", "rejected"][withdrawals++ % 3];
        settled = state === "paid";
        withdrawal = (
          await add(
            Withdrawal,
            {
              agent: partner._id,
              application: links.application,
              amount: commissionPaise / 100,
              status: state,
              requestedAt: at,
              processedAt: state === "pending" ? null : at,
              transactionId: settled ? key : "",
              account: {
                type: "upi",
                holderName: partner.name,
                upiId: "demo" + serial + "@example.test",
              },
            },
            at,
          )
        )._id;
      }
      await add(
        Commission,
        {
          payment: id,
          partner: partner._id,
          rules,
          month,
          ordinal,
          amountPaise: commissionPaise,
          status: settled ? "paid" : "pending",
          withdrawal,
        },
        at,
      );
    }
    const issued = paid
      ? Math.floor(taxable / rule.spendPaise) * rule.coins
      : 0;
    if (issued) {
      const local = new Date(+at + ist),
        d = local.getUTCDate();
      local.setUTCMonth(local.getUTCMonth() + rule.unlockMonths, 1);
      local.setUTCDate(
        Math.min(
          d,
          new Date(
            Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0),
          ).getUTCDate(),
        ),
      );
      const batch = await add(
        Batch,
        {
          wallet: wallet._id,
          payment: id,
          rules,
          issued,
          remaining: issued,
          unlockAt: new Date(+local - ist),
        },
        at,
      );
      batches[i].push(batch);
      await move(batch, "credit", issued);
    }
  }
  const price = Math.round(plan.price.amount * 100),
    discount = Math.min(5000, Math.floor(price / 4));
  // Some wallets retain unlocked credits. Their second purchase unlocks after the boundary sale.
  const recent = new Date(+lastMonth + 22 * day + ist);
  recent.setUTCMonth(recent.getUTCMonth() - 6);
  for (const age of [390, 110])
    for (let i = 0; i < 100; i++) {
      const p =
        i % 4 === 0
          ? null
          : i % 4 === 1
            ? agent
            : partners[i % partners.length];
      await purchase(
        i,
        age === 110 && i >= 30 && i < 45
          ? new Date(+recent - ist)
          : ago(age - i / 10),
        safar,
        price,
        p ? discount : 0,
        "successful",
        p,
      );
    }
  for (let i = 0; i < 101; i++) {
    await purchase(
      i % 100,
      new Date(+lastMonth + i * 4 * 3600000),
      safar,
      price,
      discount,
      "successful",
      franchise,
    );
  }
  await purchase(
    0,
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1) - ist),
    safar,
    price,
    discount,
    "successful",
    franchise,
  );
  await purchase(1, ago(1), safar, price, price, "free", agent);
  for (let i = 0; i < 10; i++)
    await purchase(
      i,
      ago(i + 1),
      safar,
      price,
      0,
      i % 2 ? "failed" : "pending",
    );
  const rp = await add(
    Plan,
    {
      service: review,
      name: "Monthly ride feedback",
      pricePaise: 49900,
      costPaise: 5000,
      days: 30,
      features: ["Parameter ratings"],
      benefits: ["Ride history"],
      active: true,
    },
    ago(100),
  );
  const points = [
    ["Noida Sector 62", 28.62, 77.36],
    ["Anand Vihar", 28.65, 77.31],
    ["Rajiv Chowk", 28.63, 77.22],
    ["Akshardham", 28.61, 77.28],
  ];
  const point = (i) => {
    const [address, lat, lng] = points[i % points.length];
    return { address, lat, lng };
  };
  for (let i = 0; i < 100; i++) {
    const driver = drivers[i]._id,
      trial = i < 50;
    let subscription, allocation, extension;
    if (trial) {
      allocation = (
        await add(
          Trial,
          {
            driver,
            rules,
            kind: "default",
            allocated: rule.trialRides,
            used: i % 2 ? 6 : 5,
          },
          ago(20),
        )
      )._id;
      if (i % 2 === 0)
        extension = (
          await add(
            Trial,
            {
              driver,
              rules,
              kind: "extension",
              allocated: 3,
              used: 1,
              assignedBy: actor._id,
            },
            ago(3),
          )
        )._id;
    } else {
      const status = i >= 90 ? "pending" : i < 60 ? "expired" : "active",
        age = status === "expired" ? 45 : 15;
      async function subscribe(offset, state, previous) {
        const startsAt = ago(offset),
          free = i === 61;
        const sub = await add(
          Subscription,
          {
            driver,
            plan: rp._id,
            previous,
            startsAt: state === "pending" ? null : startsAt,
            endsAt: state === "pending" ? null : ago(offset - rp.days),
            status: state,
            discountPercent: free ? 100 : 0,
          },
          startsAt,
        );
        await purchase(
          i,
          startsAt,
          review,
          rp.pricePaise,
          free ? rp.pricePaise : 0,
          free ? "free" : state === "pending" ? "pending" : "successful",
          null,
          { subscription: sub._id },
        );
        return sub._id;
      }
      const previous =
        i === 65 ? await subscribe(age + 30, "expired") : undefined;
      subscription = await subscribe(age, status, previous);
    }
    if (i >= 90) continue;
    for (let j = 0; j < (trial ? 6 : 5); j++) {
      const ongoing = i >= 85 && j === 4;
      const startedAt = ongoing
        ? new Date(now - 600000)
        : i === 0 && j === 5
          ? new Date(now - 30 * 60000)
          : ago((i >= 50 && i < 60 ? 40 : 7) - j);
      const durationSeconds = 1200 + (i % 20) * 60,
        endedAt = ongoing
          ? undefined
          : new Date(+startedAt + durationSeconds * 1000);
      const ride = await add(
        Ride,
        {
          driver,
          vehicle: vehicles[i],
          subscription,
          trial: j === 5 && extension ? extension : allocation,
          rideId: "DEMO-" + i + "-" + j,
          start: point(i),
          end: ongoing ? undefined : point(i + 1),
          startedAt,
          endedAt,
          durationSeconds: ongoing ? undefined : durationSeconds,
          status: ongoing ? "ongoing" : "completed",
          qrHash: ongoing
            ? undefined
            : createHash("sha256").update(randomUUID()).digest("hex"),
        },
        startedAt,
      );
      if (i === 0 ? j === 3 || j === 4 : j >= (i < 30 ? 4 : 3)) continue;
      const submittedAt = new Date(+endedAt + 60000),
        score = 3 + ((i + j) % 3);
      await add(
        Review,
        {
          driver,
          ride: ride._id,
          rules,
          submittedAt,
          visibleAt: new Date(+submittedAt + rule.visibilityMinutes * 60000),
          dayIST: new Date(+submittedAt + ist).toISOString().slice(0, 10),
          passengerName: "Demo passenger " + i,
          passengerMobile: phone(500 + i),
          ratings: {
            behaviour: 5,
            driving: score,
            cleanliness: score,
            safety: 5,
            punctuality: 4,
            overall: score,
          },
          comment:
            score === 5
              ? "Smooth ride and prompt pickup"
              : "Pickup could be quicker",
          flagged: i % 11 === 0,
          status: j === 1 ? "verified" : "pending",
          verifiedBy: j === 1 ? actor._id : undefined,
          internalRemarks: j === 1 ? "Demo check complete" : "",
        },
        submittedAt,
      );
    }
  }
  for (let i = 0; i < 25; i++) {
    const driver = drivers[i]._id,
      status = ["paid", "pending", "failed", "cancelled"][i % 4],
      at = ago(i + 1);
    const req = await add(
      Request,
      {
        driver,
        service: review,
        status,
        requestedBy: actor._id,
        amountPaise: 49900,
        purpose: "Review plan payment",
        instructions: "Check plan details before payment.",
      },
      at,
    );
    await add(
      Notification,
      {
        user: driver,
        event: "payment_request",
        request: req._id,
        body: "Demo review plan payment requested.",
      },
      at,
    );
    if (status !== "cancelled")
      await purchase(
        i,
        at,
        review,
        49900,
        0,
        status === "paid" ? "successful" : status,
        null,
        { request: req._id },
      );
  }
  await Promise.all([...models].map((m) => m.init()));
  return { tables, legacyOrphans };
}
