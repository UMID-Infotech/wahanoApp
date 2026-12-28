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
  accent: {
    violet: "#8336D6",
    yellow: theme.yellow,
    green: "#2BA84A",
    red: "#E5322D",
  },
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

export {
  screenGradient,
  screenGradientTail,
} from "../../../../packages/theme/driver";
