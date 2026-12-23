import test from "node:test";
import assert from "node:assert/strict";
import { driverOtpService } from "../server/modules/auth/otpDelivery.ts";
const mode = {
  demo: false,
  isProduction: false,
  MONGODB_URI: "mongodb://127.0.0.1:27017/otp_test",
};
const config = { TWOFACTOR_OTP_ENABLED: "true", TWOFACTOR_API_KEY: "fake-key" };
const phone = "6000000000";

test("disabled or missing key fails closed, demo stays isolated", () => {
  assert.equal(driverOtpService(mode, {}), null);
  assert.equal(
    driverOtpService(mode, { ...config, TWOFACTOR_OTP_ENABLED: "false" }),
    null,
  );
  assert.equal(
    driverOtpService(mode, { ...config, TWOFACTOR_API_KEY: " " }),
    null,
  );
  assert.equal(driverOtpService({ ...mode, demo: true }, config), null);
  assert.equal(
    driverOtpService(
      {
        ...mode,
        demo: true,
        MONGODB_URI: "mongodb://127.0.0.1:27017/wahano_demo",
      },
      config,
    ).channel,
    "demo",
  );
});
for (const template of ["", "Wahano Login"]) {
  test(
    "SMS-only request and local verification with template " +
      (template || "omitted"),
    async () => {
      let calls = 0,
        code;
      const service = driverOtpService(
        mode,
        { ...config, TWOFACTOR_OTP_TEMPLATE: template },
        async (url, opts) => {
          calls++;
          const root =
            "https://2factor.in/API/V1/fake-key/SMS/91" + phone + "/";
          assert.ok(url.startsWith(root));
          code = url.slice(root.length, root.length + 4);
          assert.match(code, /^\d{4}$/);
          assert.equal(url, root + code + (template ? "/Wahano%20Login" : ""));
          assert.equal(opts.redirect, "error");
          assert.equal(opts.cache, "no-store");
          assert.ok(opts.signal);
          return Response.json({
            Status: "Success",
            Details: "private-provider-session",
          });
        },
      );
      assert.equal(service.channel, "sms");
      const result = await service.issue(phone, "ip");
      assert.deepEqual(Object.keys(result).sort(), [
        "challenge",
        "resendSeconds",
      ]);
      assert.equal(await service.issue(phone, "ip"), false);
      assert.equal(calls, 1);
      assert.ok(service.consume(phone, result.challenge, code));
      assert.ok(!service.consume(phone, result.challenge, code));
    },
  );
}
test("no retry, provider error disclosure or voice fallback on SMS failure", async () => {
  for (const fail of [
    () => new Response("bad", { status: 429 }),
    () => Response.json({ Status: "Error", Details: "secret" }),
    () => Response.json({ Status: "Success" }),
    () => new Response("bad"),
    () => {
      throw Error("fake-key");
    },
  ]) {
    let calls = 0;
    const service = driverOtpService(mode, config, async () => {
      calls++;
      return fail();
    });
    await assert.rejects(service.issue(phone, "ip"), {
      message: "OTP delivery failed",
    });
    assert.equal(await service.issue(phone, "ip"), false);
    assert.equal(calls, 1);
  }
});

test("controller checks access before dispatch and again before creating a driver", async (t) => {
  Object.assign(process.env, config, {
    NODE_ENV: "development",
    JWT_SECRET: "isolated-test-only",
    TWOFACTOR_OTP_TEMPLATE: "",
  });
  let calls = 0,
    code;
  t.mock.method(globalThis, "fetch", async (url) => {
    calls++;
    code = url.split("/").at(-1);
    return Response.json({ Status: "Success", Details: "provider-id" });
  });
  const { requestDriverOtp, verifyDriverOtp } =
    await import("../server/modules/auth/authController.ts");
  const { default: User } = await import("../server/modules/users/User.ts");
  const { Restriction } =
    await import("../server/modules/operations/models.ts");
  let blocked = true;
  t.mock.method(Restriction, "exists", async () => blocked);
  t.mock.method(User, "find", () => ({
    select: () => ({ limit: async () => [] }),
  }));
  const res = {
    set() {},
    status(n) {
      this.n = n;
      return this;
    },
    json(data) {
      this.data = data;
    },
  };
  const req = { body: { phone }, ip: "test" };
  await requestDriverOtp(req, res);
  assert.equal(res.n, 403);
  assert.equal(calls, 0);
  blocked = false;
  await requestDriverOtp(req, res);
  assert.equal(calls, 1);
  assert.equal(res.data.channel, "sms");
  assert.equal(res.data.code, undefined);
  assert.notEqual(res.data.challenge, "provider-id");
  req.body = { phone, challenge: res.data.challenge, code };
  blocked = true;
  await verifyDriverOtp(req, res);
  assert.match(res.data.message, /blacklisted/);
  assert.equal(calls, 1);
});
