import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { screenGradient, screenGradientTail } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

// Anchor the light transition to the section boundary even if the hero is empty.
export default function ScreenGradient({
  children,
  trailing,
}: {
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <View>
      <View style={styles.leading}>{children}</View>
      <View style={styles.trailing}>{trailing}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  leading: {
    backgroundImage: screenGradient,
    paddingTop: spacing.lg,
  },
  trailing: {
    backgroundImage: screenGradientTail,
    paddingTop: spacing.xl,
  },
});
