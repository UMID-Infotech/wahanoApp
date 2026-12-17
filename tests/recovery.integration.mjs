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
    assert.ok(m.html.includes(origin + "/reset-password#" + token));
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
