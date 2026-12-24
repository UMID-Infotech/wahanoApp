import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { screenGradient } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

// Wrap the leading content below Header. Without a hero only the padding fades.
export default function ScreenGradient({ children }: { children: ReactNode }) {
  return <View style={styles.gradient}>{children}</View>;
}

const styles = StyleSheet.create({
  gradient: {
    backgroundImage: screenGradient,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
