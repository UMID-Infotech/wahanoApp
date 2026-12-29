const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("dotenv");

const releaseOrigin = "https://wahano.com";
const previewPackage = "com.wahano.app.preview";
const releaseMedia = "https://ik.imagekit.io/wahano/";

module.exports = ({ config }) => {
  const target = process.env.WAHANO_BUILD_TARGET;
  const profile = process.env.EAS_BUILD_PROFILE;
  const supported = ["preview", "production"];
  const selected = target || profile;

  if ((target && !supported.includes(target)) ||
      (profile && !supported.includes(profile)) ||
      (target && profile && target !== profile) ||
      (process.env.EAS_BUILD === "true" && !selected)) {
    throw new Error("Only the approved Wahano preview and production cloud builds are configured; target and profile must match.");
  }

  if (selected) {
    const production = selected === "production";
    const label = production ? "Production" : "Preview";
    for (const key of ["EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_WEB_BASE_URL"]) {
      if (process.env[key] !== releaseOrigin) {
        throw new Error(`${label} requires ${key}=${releaseOrigin}.`);
      }
    }
    if (config.android?.package !== previewPackage) {
      throw new Error("Unexpected Android package in the base Wahano configuration.");
    }
    if (process.env.IMAGEKIT_URL_ENDPOINT !== releaseMedia) {
      throw new Error(`Unexpected public media endpoint for the Wahano ${selected}.`);
    }
    // Preserve the linked EAS project and use the supplied full-size PNG for
    // the official Android launcher, rather than the template adaptive assets.
    const android = { ...config.android };
    if (production) {
      delete android.adaptiveIcon;
      android.package = "com.wahano.app";
      android.icon = config.icon;
    }
    return {
      ...config,
      ...(production ? { name: "Wahano", android } : {}),
      extra: { ...config.extra, imageKitEndpoint: releaseMedia },
    };
  }

  const file = path.resolve(__dirname, "../../.env");
  const endpoint =
    process.env.IMAGEKIT_URL_ENDPOINT ??
    (fs.existsSync(file)
      ? parse(fs.readFileSync(file)).IMAGEKIT_URL_ENDPOINT
      : "");
  return {
    ...config,
    extra: { ...config.extra, imageKitEndpoint: endpoint?.trim() || "" },
  };
};
