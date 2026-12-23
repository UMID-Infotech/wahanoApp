const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("dotenv");

module.exports = ({ config }) => {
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
