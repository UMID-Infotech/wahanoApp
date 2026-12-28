// Platform-independent defaults. Used by native screens and the website, including admin.
export const driverTheme = {
  navy: "#0B1D65",
  yellow: "#FFD51A",
  white: "#FFFFFF",
  family: "Inter",
  banner: { radius: 24, vertical: 24, horizontal: 18, dividerGap: 16 },
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 26,
    heading: 27,
    title: 30,
  },
  weights: { regular: "400", medium: "500", semibold: "600", bold: "700" },
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { sm: 8, md: 12, lg: 16, xl: 32, pill: 999 },
} as const;

export function assetUrl(endpoint: string, path: string) {
  if (!/^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9_-]+)*\/?$/i.test(endpoint))
    return "";
  if (!/^[\w-]+(?:\/[\w-]+)*\.(svg|png|webp|jpe?g)$/i.test(path)) return "";
  return endpoint.replace(/\/$/, "") + "/wahano/" + path;
}

export function iconPath(name: string) {
  const folder = /^(home|car|receipt|grid)(-outline)?$/.test(name)
    ? "navigation"
    : /^(help|chat)/.test(name)
      ? "support"
      : /^(person|people)/.test(name)
        ? "profile"
        : /^(shield|star|car-sport|document|ribbon)/.test(name)
          ? "services"
          : "common";
  return "icons/" + folder + "/" + name + ".svg";
}

export function tileWidth(width: number, columns: number, gap: number) {
  return Math.floor((width - gap * (columns - 1)) / columns);
}

// Preserve existing imports while keeping card settings in one module.
export {
  cardFrame,
  cardGradients,
  getCardGradient,
  getCardStyle,
} from "./cards";

// Relative to the shared ImageKit wahano folder. Resolve with assetUrl.
export const sharedArtwork = {
  lavenderIce: "backgrounds/lavender-ice.png",
  driverReputation: "illustrations/driver-reputation.png",
} as const;

// Shared header-to-content transition for mobile and public web profile.
export const screenGradient =
  "linear-gradient(to bottom, " +
  driverTheme.navy +
  " 0%, " +
  driverTheme.navy +
  " 35%, #263D8C 55%, #A9B5DD 100%)";
export const screenGradientTail =
  "linear-gradient(to bottom, #A9B5DD 0%, #EDF0FA 65%, " +
  driverTheme.white +
  " 100%)";
