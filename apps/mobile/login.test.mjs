import test from "node:test";
import assert from "node:assert/strict";
import {
  nationalNumber,
  PHONE_PATTERN,
  OTP_LOGIN_AVAILABLE,
} from "./src/constants/loginConstants.ts";

test("normalizes Indian phone numbers including paste and autofill", () => {
  for (const input of ["6000000000", "+91 60000-00000", "916000000000", "06000000000"]) {
    const phone = nationalNumber(input);
    assert.equal(phone, "6000000000");
    assert.ok(PHONE_PATTERN.test(phone));
  }
});

test("rejects invalid prefixes, foreign codes, letters and extra digits", () => {
  for (const input of ["", "1234567890", "60000", "60000000001", "6000x00000", "+1 6000000000"]) {
    assert.equal(PHONE_PATTERN.test(nationalNumber(input)), false);
  }
});

test("UI milestone does not enable SMS authentication", () => {
  assert.equal(OTP_LOGIN_AVAILABLE, false);
});
