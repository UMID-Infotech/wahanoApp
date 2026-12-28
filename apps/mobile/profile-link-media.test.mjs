import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  driverPublicUrl,
  isLocalProfileUrl,
  checkPublicProfile,
} from "./src/utils/publicProfileLink.ts";
import { sendToImageKit } from "./src/utils/profileMediaTransfer.ts";

test("both profile screens can share the same permanent link; LAN loopback falls back to the PC", () => {
  assert.equal(
    driverPublicUrl(
      "test-code",
      "http://192.168.1.8:5000",
      "http://localhost:5173",
    ),
    "http://192.168.1.8:5173/driver/test-code",
  );
  assert.equal(
    driverPublicUrl("test-code", "https://wahano.com", "https://wahano.com"),
    "https://wahano.com/driver/test-code",
  );
  assert.equal(isLocalProfileUrl("http://192.168.1.8:5173/driver/test"), true);
  assert.equal(isLocalProfileUrl("https://wahano.com/driver/test"), false);
});
test("opening verifies website proxy and handles unreachable and missing profiles", async (t) => {
  const link = "http://192.168.1.8:5173/driver/test";
  const mock = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(
      url,
      "http://192.168.1.8:5173/api/public/driver-profiles/test",
    );
    return new Response("{}", {
      headers: { "content-type": "application/json" },
    });
  });
  await checkPublicProfile(link, "test");
  mock.mock.mockImplementation(async () => {
    throw new TypeError("network error");
  });
  await assert.rejects(
    checkPublicProfile(link, "test"),
    /Local website is not reachable/,
  );
  mock.mock.mockImplementation(async () => new Response("{}", { status: 404 }));
  await assert.rejects(
    checkPublicProfile(link, "test"),
    /Driver profile is unavailable/,
  );
});
test("direct provider transfer reports real progress and safe provider errors", async () => {
  const before = globalThis.XMLHttpRequest;
  const statuses = [];
  let response = { status: 200, body: { fileId: "file123" } };
  globalThis.XMLHttpRequest = class {
    upload = {};
    open(method, url) {
      assert.equal(method, "POST");
      assert.equal(url, "https://upload.imagekit.io/api/v2/files/upload");
    }
    send() {
      this.upload.onprogress({ lengthComputable: true, loaded: 5, total: 10 });
      this.status = response.status;
      this.responseText = JSON.stringify(response.body);
      this.onload();
    }
  };
  try {
    assert.equal(
      await sendToImageKit(
        "https://upload.imagekit.io/api/v2/files/upload",
        new FormData(),
        (x) => statuses.push(x),
      ),
      "file123",
    );
    assert.deepEqual(statuses, [
      { phase: "uploading" },
      { phase: "uploading", percent: 50 },
    ]);
    response = {
      status: 400,
      body: { errorCode: "INVALID_REQUEST", message: "sensitive payload" },
    };
    await assert.rejects(
      sendToImageKit(
        "https://upload.imagekit.io/api/v2/files/upload",
        new FormData(),
        () => {},
      ),
      /HTTP 400 · INVALID_REQUEST/,
    );
  } finally {
    globalThis.XMLHttpRequest = before;
  }
});

test("profile UI keeps the URL and actions without explanatory copy, and offers first vehicle only", () => {
  const link = readFileSync(
    new URL("./src/components/profile/PublicProfileLink.tsx", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(link, /Anyone with this link|Local testing link/);
  assert.match(link, /Share link/);
  assert.match(link, /Open link/);
  assert.match(link, /accessibilityRole="alert"/);
  const profile = readFileSync(
    new URL("./src/screens/profile/ProfileScreen.tsx", import.meta.url),
    "utf8",
  );
  assert.match(
    profile,
    /!vehicle && data\.vehicles\.length === 0 && \(\s*<Action\s+label="Add vehicle"/,
  );
  assert.match(profile, /label="Edit"/);
});
