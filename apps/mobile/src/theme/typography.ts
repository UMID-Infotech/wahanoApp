import { driverTheme } from "../../../../packages/theme/driver";
export const { sizes: fontSizes, weights: fontWeights } = driverTheme;
export type FontSizeKey = keyof typeof fontSizes;
export type FontWeightKey = keyof typeof fontWeights;
export const families = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;
