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

// Fixed Figma colours for both light and dark mode. Order defines the cycle.
export const cardGradients = [
  "linear-gradient(to bottom, #F8FCFF 0%, #DDEFFD 100%)",
  "linear-gradient(to bottom, #FAF7FF 0%, #E6DCFA 100%)",
  "linear-gradient(to bottom, #FFF7FC 0%, #F0DDF8 100%)",
] as const;

export const cardFrame = {
  borderRadius: 20,
  borderWidth: 2,
  borderColor: driverTheme.white,
} as const;

// Pass the zero-based position in the visible list, including across rows.
export function getCardGradient(index: number) {
  return cardGradients[index % cardGradients.length] ?? cardGradients[0];
}

export function getCardStyle(index: number) {
  return {
    ...cardFrame,
    backgroundColor: cardFrame.borderColor,
    backgroundImage: getCardGradient(index),
  };
}
