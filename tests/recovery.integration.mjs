import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import mongoose from "mongoose";
import express from "express";
import cookieParser from "cookie-parser";
test("admin reset binds the account, consumes one link and invalidates prior sessions", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  const db = "recovery_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { recoveryRouter, appOrigin } =
    await import("../server/modules/auth/recovery.ts");
  const { default: auth } =
    await import("../server/modules/auth/authRoutes.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const origin = "https://example.test";
  assert.equal(appOrigin(origin + "/"), origin);
  for (const url of [
    "http://example.test",
    "https://admin@example.test",
    "https://example.test/path",
    "invalid",
  ])
    assert.equal(appOrigin(url), undefined);
  const messages = [];
  const server = express()
    .use(express.json(), cookieParser())
    .use(
      recoveryRouter(async (m) => {
        messages.push(m);
      }, origin),
    )
    .use(auth)
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const url = "http://127.0.0.1:" + server.address().port;
  const post = (path, body) =>
    fetch(url + "/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const email = "admin@example.test",
    password = randomUUID();
  const user = await User.create({
    name: "Test Admin",
    email,
    password,
    role: "admin",
    phone: "9000000001",
  });
  await User.create({
    name: "Test Driver",
    email: "driver@example.test",
    password,
    role: "driver",
    phone: "9000000002",
  });
  const login = await post("login", { email, password });
  assert.equal(login.status, 200);
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const session = () => fetch(url + "/me", { headers: { cookie } });
  assert.equal((await session()).status, 200);
  const request = async (email) =>
    (await post("forgot-password", { email })).text();
  const response = await request("nobody@example.test");
  assert.equal(await request("driver@example.test"), response);
  const Reset = mongoose.model("AdminReset");
  async function issue(n) {
    assert.equal(await request(email.toUpperCase()), response);
    for (let i = 0; i < 100 && messages.length < n; i++) await wait(20);
    assert.equal(messages.length, n);
    const m = messages[n - 1];
    assert.equal(m.to, email);
    const token = m.text.split("#")[1].split("\n")[0];
    assert.match(token, /^[a-f0-9]{64}$/);
    assert.ok(
      m.html.includes(origin + "/wahano/admin/reset-password#" + token),
    );
    assert.ok(
      !JSON.stringify(await Reset.find()).includes(token) &&
        !response.includes(token),
    );
    return token;
  }
  const next = randomUUID();
  const reset = (token, p = next, confirmPassword = p) =>
    post("reset-password", { token, password: p, confirmPassword });
  const first = await issue(1);
  await Reset.updateOne({ _id: user._id }, { expiresAt: new Date(0) });
  assert.equal((await reset(first)).status, 400);
  const second = await issue(2);
  await User.updateOne({ _id: user._id }, { email: "other@example.test" });
  assert.equal((await reset(second)).status, 400);
  await User.updateOne({ _id: user._id }, { email });
  const token = await issue(3);
  assert.equal((await reset(second)).status, 400);
  assert.equal(await request(email), response);
  await wait(100);
  assert.equal(messages.length, 3);
  assert.equal((await reset(token, "short")).status, 400);
  assert.equal((await reset(token, next, password)).status, 400);
  const results = await Promise.all([reset(token), reset(token)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
  assert.equal((await reset(token)).status, 400);
  assert.equal((await session()).status, 401);
  assert.equal((await post("login", { email, password })).status, 401);
  assert.equal((await post("login", { email, password: next })).status, 200);
});

test("only recovery can opt into local SMTP and production still requires HTTPS", async (t) => {
  process.env.JWT_SECRET = randomUUID();
  const { configuredRecovery } =
    await import("../server/modules/auth/recovery.ts");
  const { readSettings } =
    await import("../server/modules/notifications/settings.ts");
  const vars = {
    WAHANO_EMAIL_ENABLED: "true",
    SMTP_HOST: "smtp.example.test",
    SMTP_PORT: "587",
    SMTP_USER: "sender@example.test",
    SMTP_PASSWORD: randomUUID(),
    SMTP_FROM: "sender@example.test",
    WAHANO_ADMIN_EMAILS: "alerts@example.test",
    WAHANO_APP_URL: "http://localhost:5173",
  };
  const messages = [];
  let transports = 0;
  const mock = (config) => {
    transports++;
    assert.equal(config.host, vars.SMTP_HOST);
    return {
      mode: "smtp",
      deliver: async (message) => {
        messages.push(message);
      },
    };
  };
  configuredRecovery(vars, true, false, mock);
  vars.WAHANO_ALLOW_LOCAL_PASSWORD_RESET_EMAIL = "true";
  assert.equal(readSettings(vars, true, false).mode, "simulate");
  assert.equal(readSettings(vars, false, false).mode, "disabled");
  configuredRecovery(vars, false, true, mock);
  configuredRecovery(
    { ...vars, WAHANO_EMAIL_ENABLED: "false" },
    true,
    false,
    mock,
  );
  for (const url of [
    "http://localhost.example.test",
    "http://localhost:5173/path",
    "http://user@localhost",
    "https://example.test",
  ])
    configuredRecovery({ ...vars, WAHANO_APP_URL: url }, true, false, mock);
  assert.equal(transports, 0);
  configuredRecovery(
    { ...vars, WAHANO_APP_URL: "https://example.test" },
    false,
    true,
    mock,
  );
  assert.equal(transports, 1);
  const db = "local_reset_test_" + randomUUID().replaceAll("-", "");
  await mongoose.connect("mongodb://127.0.0.1:27017/" + db, {
    serverSelectionTimeoutMS: 3000,
  });
  t.after(async () => {
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const { default: User } = await import("../server/modules/users/User.ts");
  const email = "owner@example.test";
  await User.create({
    name: "Admin",
    email,
    role: "admin",
    phone: "9000000005",
    password: randomUUID(),
  });
  const server = express()
    .use(express.json())
    .use(configuredRecovery(vars, true, false, mock))
    .listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const post = (path, body) =>
    fetch("http://127.0.0.1:" + server.address().port + "/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  const response = await post("forgot-password", { email });
  for (let i = 0; i < 100 && !messages.length; i++) await wait(20);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, email);
  const link = messages[0].text.split("\n")[1];
  assert.match(
    link,
    /^http:\/\/localhost:5173\/wahano\/admin\/reset-password#[a-f0-9]{64}$/,
  );
  const token = new URL(link).hash.slice(1);
  assert.ok(!(await response.text()).includes(token));
  const password = randomUUID();
  assert.equal(
    (
      await post("reset-password", {
        token,
        password,
        confirmPassword: password,
      })
    ).status,
    200,
  );

  for (const [role, portal] of [
    ["sub_admin", "admin"],
    ["on_role_agent", "agent"],
    ["off_role_agent", "franchise"],
  ]) {
    const email = portal + "-reset@example.test";
    const account = await User.create({
      name: "Reset Partner",
      email,
      role,
      password: randomUUID(),
    });
    const n = messages.length;
    await post("forgot-password", {
      email,
      portal: portal === "admin" ? "agent" : "admin",
    });
    await post("forgot-password", { email, portal });
    for (let i = 0; i < 100 && messages.length === n; i++) await wait(20);
    assert.equal(messages.length, n + 1);
    assert.equal(messages[n].to, email);
    const url = new URL(messages[n].text.split("\n")[1]);
    assert.equal(url.pathname, "/wahano/" + portal + "/reset-password");
    const body = {
      token: url.hash.slice(1),
      password,
      confirmPassword: password,
    };
    assert.equal((await post("reset-password", body)).status, 200);
    assert.equal((await post("reset-password", body)).status, 400);
    const updated = await User.findById(account.id).select(
      "+password +sessionVersion",
    );
    assert.equal(await updated.comparePassword(password), true);
    assert.equal(updated.sessionVersion, 1);
  }
});
