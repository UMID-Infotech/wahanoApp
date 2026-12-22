// apps/mobile/src/components/common/Skeleton.tsx
import { useEffect, useRef } from "react";
import { Animated, type StyleProp, type ViewStyle } from "react-native";

import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";

interface SkeletonProps {
  style?: StyleProp<ViewStyle>;
}

// Pulsing placeholder block shown while data loads.
// Hidden from screen readers. The parent describes the loading state.
export default function Skeleton({ style }: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        { backgroundColor: colors.brand[100], borderRadius: radius.md, opacity },
        style,
      ]}
    />
  );
}