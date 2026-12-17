import test from "node:test";
import assert from "node:assert/strict";
import { serviceIdentifiers } from "../apps/web/src/features/admin/serviceIdentifiers.ts";
test("service name suggestions follow slug and code formats", () => {
  assert.deepEqual(serviceIdentifiers(" Driver Review & Rating "), {
    code: "DRIVER_REVIEW_RATING",
    slug: "driver-review-rating",
  });
  assert.deepEqual(serviceIdentifiers("Driver Verification"), {
    code: "DRIVER_VERIFICATION",
    slug: "driver-verification",
  });
  for (const name of [
    "24/7 Help",
    "Café services",
    "X",
    "Quick-Care ".repeat(15),
  ]) {
    const { slug, code } = serviceIdentifiers(name);
    assert.match(code, /^[A-Z][A-Z0-9_]{1,59}$/);
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(slug.length <= 100);
  }
});
