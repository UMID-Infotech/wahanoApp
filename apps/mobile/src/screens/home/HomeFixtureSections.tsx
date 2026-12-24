// apps/mobile/src/screens/home/HomeFixtureSections.tsx

// FIXTURE ONLY. These sections show the layout from the design.
// There is no verified backend contract for their content yet, so they are
// rendered only in development builds (HomeScreen checks __DEV__).
// They never appear in a release build. Delete this file when real data exists.
import AppIcon from "../../components/common/AppIcon";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import AppText from "../../components/common/AppText";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

function FaqRow() {
  const router = useRouter();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="FAQs"
      onPress={() => router.push("/faqs")}
      style={({ pressed }) => [
        styles.card,
        styles.row,
        pressed && styles.pressed,
      ]}
    >
      <AppIcon name="help-circle" size={28} color={colors.brand[600]} />
      <View style={styles.flex}>
        <AppText size="sm" weight="bold" color={colors.copy[900]}>
          FAQs
        </AppText>
        <AppText size="xs" color={colors.copy[400]}>
          Our products, Plan, Payment & More
        </AppText>
      </View>
      <AppIcon name="chevron-forward" size={20} color={colors.brand[600]} />
    </Pressable>
  );
}

export default function HomeFixtureSections() {
  return (
    <View style={styles.wrapper}>
      <AppText size="xs" weight="semibold" color={colors.copy[400]}>
        LAYOUT PREVIEW. Fixture, development build only, not live data.
      </AppText>
      <FaqRow />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  flex: { flex: 1 },
  pressed: { opacity: 0.85 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brand[100],
  },
});
