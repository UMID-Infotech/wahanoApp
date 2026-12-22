// apps/mobile/src/components/common/EmptyState.tsx
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import AppText from "./AppText";

interface EmptyStateProps {
  title: string;
  message?: string;
}

export default function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <View accessible style={styles.container}>
      <Ionicons name="albums-outline" size={36} color={colors.copy[400]} />
      <AppText weight="semibold" color={colors.copy[900]} style={styles.text}>
        {title}
      </AppText>
      {message ? (
        <AppText size="sm" color={colors.copy[400]} style={styles.text}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  text: { textAlign: "center" },
});