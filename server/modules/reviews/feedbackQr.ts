import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QRCodeSVG } from "qrcode.react";
import { env } from "../../config/env.js";

// Only construct the existing feedback route at a configured website origin.
// Local testing additionally permits loopback/private LAN HTTP origins.
export function feedbackOrigin(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 300) return null;
  try {
    const url = new URL(value);
    if (
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;
    if (
      url.protocol === "https:" &&
      env.CLIENT_URL.split(",").some((s) => {
        try {
          return new URL(s.trim()).origin === url.origin;
        } catch {
          return false;
        }
      })
    )
      return url.origin;
    if (
      env.NODE_ENV !== "production" &&
      url.protocol === "http:" &&
      /^(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(
        url.hostname,
      )
    )
      return url.origin;
  } catch {
    /* invalid origin */
  }
  return null;
}
export function createFeedbackQr(origin: string, token: string) {
  const url = new URL("/ride-feedback", origin);
  url.hash = token;
  const feedbackUrl = url.href;
  const qrSvg = renderToStaticMarkup(
    createElement(QRCodeSVG, {
      value: feedbackUrl,
      size: 264,
      level: "M",
      marginSize: 4,
      bgColor: "#FFFFFF",
      fgColor: "#000000",
      title: "Ride feedback QR code",
    }),
  );
  return { feedbackUrl, qrSvg };
}
