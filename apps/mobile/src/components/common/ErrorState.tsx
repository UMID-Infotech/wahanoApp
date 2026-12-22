// apps/mobile/src/components/common/ErrorState.tsx
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { RETRY_LABEL } from "../../constants/homeConstants";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import AppText from "./AppText";
import Button from "./Button";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  retryLabel?: string;
}

export default function ErrorState({
  message,
  onRetry,
  retryLabel = RETRY_LABEL,
}: ErrorStateProps) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.container}
    >
      <Ionicons name="alert-circle-outline" size={36} color={colors.copy[400]} />
      <AppText color={colors.copy[700]} style={styles.text}>
        {message}
      </AppText>
      <Button label={retryLabel} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  text: { textAlign: "center" },
});