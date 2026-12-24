// Shared card design for web and native. Dimensions use logical pixels.
export const serviceGrid = {
  columns: 3,
  gap: 10,
  compactBreakpoint: 350,
  compactColumns: 4,
  wideCompactColumns: 5,
} as const;

export const cardIcons = {
  service: { box: 52, image: 34, glyph: 28, fallback: 26 },
  feature: { image: 28 },
} as const;

const service = {
  minHeight: 118,
  alignItems: "center",
  padding: 12,
  gap: 8,
  borderRadius: 16,
} as const;

export const cardVariants = {
  default: { padding: 12, gap: 8, borderRadius: 16 },
  service,
  compact: { ...service, minHeight: 94, padding: 4, gap: 4 },
  feature: {
    width: 104,
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  wallet: { padding: 16, gap: 8, borderRadius: 16 },
  promotional: { padding: 24, gap: 12, borderRadius: 24 },
} as const;

export type CardVariant = keyof typeof cardVariants;

// Fixed Figma colours for both light and dark mode. Order defines the cycle.
export const cardGradients = [
  "linear-gradient(to bottom, #F8FCFF 0%, #DDEFFD 100%)",
  "linear-gradient(to bottom, #FAF7FF 0%, #E6DCFA 100%)",
  "linear-gradient(to bottom, #FFF7FC 0%, #F0DDF8 100%)",
] as const;

export const cardFrame = {
  borderRadius: 20,
  borderWidth: 2,
  borderColor: "#FFFFFF",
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
