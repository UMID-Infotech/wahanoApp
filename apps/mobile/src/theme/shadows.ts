// apps/mobile/src/theme/shadows.ts
import { Platform, type ViewStyle } from "react-native";

import { colors } from "./colors";

export const shadows: { floating: ViewStyle } = {
  floating:
    Platform.select<ViewStyle>({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
      },
      default: { elevation: 10 },
    }) ?? {},
};