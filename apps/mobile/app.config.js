const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("dotenv");

const previewOrigin = "https://wahano.com";
const previewPackage = "com.wahano.app.preview";
const previewMedia = "https://ik.imagekit.io/wahano/";

module.exports = ({ config }) => {
  const target = process.env.WAHANO_BUILD_TARGET;
  const profile = process.env.EAS_BUILD_PROFILE;
  const preview = target === "preview" || profile === "preview";

  if ((target && target !== "preview") || (profile && profile !== "preview") ||
      (process.env.EAS_BUILD === "true" && !preview)) {
    throw new Error("Only the approved Wahano preview cloud build is configured.");
  }

  if (preview) {
    for (const key of ["EXPO_PUBLIC_API_BASE_URL", "EXPO_PUBLIC_WEB_BASE_URL"]) {
      if (process.env[key] !== previewOrigin) {
        throw new Error(`Preview requires ${key}=${previewOrigin}.`);
      }
    }
    if (config.android?.package !== previewPackage) {
      throw new Error("Unexpected Android package for the Wahano preview.");
    }
    if (process.env.IMAGEKIT_URL_ENDPOINT !== previewMedia) {
      throw new Error("Unexpected public media endpoint for the Wahano preview.");
    }
    return {
      ...config,
      extra: { ...config.extra, imageKitEndpoint: previewMedia },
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
