import test from "node:test";
import assert from "node:assert/strict";

// Physical-device LAN setup: the default loopback web URL is replaced by the API PC.
process.env.EXPO_PUBLIC_API_BASE_URL = "http://192.168.1.8:5000";
process.env.EXPO_PUBLIC_WEB_BASE_URL = "http://localhost:5173";
const { fetchRides, startRide, endRide, fetchRideQr } =
  await import("./src/api/ridesApi.ts");

test("ride API sends only endpoint coordinates at start/end and uses the authenticated ride ID", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    calls.push({
      url,
      method: opts.method,
      credentials: opts.credentials,
      body: opts.body && JSON.parse(opts.body),
    });
    return Response.json({ rideId: "test-ride" });
  });
  const pickup = { lat: 28.5, lng: 77.2, address: "Pickup" };
  const drop = { lat: 28.6, lng: 77.3, address: "Drop" };
  await fetchRides(2);
  await startRide(pickup);
  await endRide("test-ride", drop);
  assert.deepEqual(
    calls.map((c) => [c.url, c.method, c.body]),
    [
      ["http://192.168.1.8:5000/api/driver/rides?page=2", "GET", undefined],
      ["http://192.168.1.8:5000/api/driver/rides", "POST", pickup],
      ["http://192.168.1.8:5000/api/driver/rides/test-ride/end", "POST", drop],
    ],
  );
  assert.ok(calls.every((c) => c.credentials === "include"));
});
test("QR requests the same LAN website origin and rejects untrusted or non-ride links", async (t) => {
  const token = "a".repeat(43);
  let feedbackUrl = "http://192.168.1.8:5173/ride-feedback#" + token;
  let qrSvg = "<svg><path /></svg>";
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(
      url,
      "http://192.168.1.8:5000/api/driver/rides/test-ride/feedback-link",
    );
    assert.deepEqual(JSON.parse(opts.body), {
      websiteOrigin: "http://192.168.1.8:5173",
    });
    return Response.json({ feedbackUrl, qrSvg });
  });
  assert.deepEqual(await fetchRideQr("test-ride"), {
    rideId: "test-ride",
    feedbackUrl,
    qrSvg,
  });
  feedbackUrl = "https://invalid.example/ride-feedback#" + token;
  await assert.rejects(fetchRideQr("test-ride"), /Invalid ride feedback QR/);
  feedbackUrl = "http://192.168.1.8:5173/driver#" + token;
  await assert.rejects(fetchRideQr("test-ride"), /Invalid ride feedback QR/);
  feedbackUrl = "http://192.168.1.8:5173/ride-feedback#" + token;
  qrSvg = "<html>invalid</html>";
  await assert.rejects(fetchRideQr("test-ride"), /Invalid ride feedback QR/);
});
