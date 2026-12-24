import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assetUrl,
  driverTheme,
  iconPath,
  tileWidth,
} from "../../packages/theme/driver.ts";
import config from "./app.config.js";

test("ImageKit ID and media folder both retained", () => {
  for (const end of ["", "/"])
    assert.equal(
      assetUrl("https://ik.imagekit.io/wahano" + end, iconPath("home")),
      "https://ik.imagekit.io/wahano/wahano/icons/navigation/home.svg",
    );
  assert.equal(assetUrl("", iconPath("home")), "");
  assert.equal(assetUrl("https://cdn.example", "../secret.svg"), "");
});
test("only endpoint is added to Expo extra", () => {
  process.env.IMAGEKIT_PRIVATE_KEY = "fake-private-test";
  process.env.IMAGEKIT_URL_ENDPOINT = "https://cdn.example/";
  assert.deepEqual(config({ config: { extra: { existing: true } } }).extra, {
    existing: true,
    imageKitEndpoint: "https://cdn.example/",
  });
});
test("brand and banner match supplied spec", () => {
  assert.equal(driverTheme.navy, "#0B1D65");
  assert.equal(driverTheme.yellow, "#FFD51A");
  assert.equal(driverTheme.banner.radius, 24);
  assert.equal(driverTheme.sizes.heading, 27);
});
test("Figma tile widths and small display fit", () => {
  assert.equal(tileWidth(390, 3, 10), 123);
  assert.equal(tileWidth(390, 5, 10), 70);
  for (const width of [288, 328, 358, 398]) {
    const count = width >= 350 ? 5 : 4;
    assert.ok(tileWidth(width, count, 10) * count + (count - 1) * 10 <= width);
  }
});
