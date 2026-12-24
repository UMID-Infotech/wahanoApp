import { isLoaded } from "expo-font";
import { families } from "../../theme/typography";
// apps/mobile/src/components/common/AppText.tsx
import { Text, type TextProps } from "react-native";

import { colors } from "../../theme/colors";
import {
  fontSizes,
  fontWeights,
  type FontSizeKey,
  type FontWeightKey,
} from "../../theme/typography";

interface AppTextProps extends TextProps {
  size?: FontSizeKey;
  weight?: FontWeightKey;
  color?: string;
}

export default function AppText({
  size = "md",
  weight = "regular",
  color = colors.ink,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      // Large system fonts are supported, but capped so layouts do not break.
      maxFontSizeMultiplier={1.3}
      style={[
        {
          fontSize: fontSizes[size],
          ...(isLoaded(families[weight])
            ? { fontFamily: families[weight] }
            : { fontWeight: fontWeights[weight] }),
          color,
        },
        style,
      ]}
      {...rest}
    />
  );
}
