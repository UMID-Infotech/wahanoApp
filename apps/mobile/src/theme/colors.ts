import { colors as shared } from "../../../../packages/theme/colors";
import { driverTheme as theme } from "../../../../packages/theme/driver";

export const colors = {
  brand: {
    ...shared.brand,
    600: theme.navy,
    700: theme.navy,
    900: theme.navy,
    950: theme.navy,
  },
  accent: { violet: "#8336D6", yellow: theme.yellow, green: "#2BA84A", red: "#E5322D" },
  lavender: "#EEF0FB",
  action: theme.navy,
  heading: theme.navy,
  link: "#008848",
  danger: "#C62828",
  paper: theme.white,
  canvas: shared.canvas,
  ink: shared.ink,
  copy: shared.copy,
  shadow: shared.overlay,
} as const;

const transition = "#A9B5DD";
export const screenGradient = [
  "linear-gradient(to bottom",
  `${colors.action} 0%`,
  `${colors.action} 35%`,
  "#263D8C 55%",
  `${transition} 100%)`,
].join(", ");

export const screenGradientTail = [
  "linear-gradient(to bottom",
  `${transition} 0%`,
  "#EDF0FA 65%",
  `${colors.paper} 100%)`,
].join(", ");
