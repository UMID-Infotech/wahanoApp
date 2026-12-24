import type { ReactNode } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import {
  cardFrame,
  cardVariants,
  getCardStyle,
  type CardVariant,
} from "../../../../../packages/theme/cards";
import { shadows } from "../../theme/shadows";

interface WahanoCardProps {
  children: ReactNode;
  variant?: CardVariant;
  gradientIndex?: number;
  backgroundColor?: ViewStyle["backgroundColor"];
  width?: ViewStyle["width"];
  height?: ViewStyle["height"];
  direction?: "row" | "column";
  shadow?: keyof typeof shadows;
  style?: StyleProp<ViewStyle>;
  accessible?: boolean;
  accessibilityLabel?: string;
  onPress?: () => void;
}

// Children own the content. A solid colour takes precedence over the gradient.
export default function WahanoCard({
  children,
  variant = "default",
  gradientIndex,
  backgroundColor,
  width,
  height,
  direction,
  shadow,
  style,
  accessible,
  accessibilityLabel,
  onPress,
}: WahanoCardProps) {
  const frame: StyleProp<ViewStyle> = [
    cardVariants[variant],
    gradientIndex !== undefined &&
      (backgroundColor === undefined ? getCardStyle(gradientIndex) : cardFrame),
    shadow && shadows[shadow],
    backgroundColor !== undefined && { backgroundColor },
    width !== undefined && { width },
    height !== undefined && { height, minHeight: 0 },
    direction && { flexDirection: direction },
    style,
  ];

  if (!onPress) {
    return (
      <View
        accessible={accessible}
        accessibilityLabel={accessibilityLabel}
        style={frame}
      >
        {children}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [frame, pressed && { opacity: 0.85 }]}
    >
      {children}
    </Pressable>
  );
}
