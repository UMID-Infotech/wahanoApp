// apps/mobile/src/components/services/PlanFeatures.tsx
import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import type { ServiceFeature } from "../../types/ServiceDetails";
import AppText from "../common/AppText";
import ImageKitImage from "../common/ImageKitImage";

const CARD_WIDTH = 104;

interface PlanFeaturesProps {
  title: string;
  features: ServiceFeature[];
}

function FeatureCard({ feature }: { feature: ServiceFeature }) {
  return (
    <View accessible style={styles.card}>
      {feature.iconName ? (
        <Ionicons name={feature.iconName} size={28} color={colors.brand[600]} />
      ) : (
        <ImageKitImage
          uri={feature.iconUri}
          style={styles.iconImage}
          resizeMode="contain"
          fallback={
            <Ionicons
              name="ellipse-outline"
              size={28}
              color={colors.brand[600]}
            />
          }
        />
      )}
      <AppText
        size="xs"
        weight="bold"
        color={colors.ink}
        style={styles.centered}
      >
        {feature.title}
      </AppText>
      {feature.description ? (
        <AppText size="xs" color={colors.copy[400]} style={styles.centered}>
          {feature.description}
        </AppText>
      ) : null}
    </View>
  );
}

// "Plan Features" title with a line on each side, then a row of cards
// that scrolls sideways.
export default function PlanFeatures({ title, features }: PlanFeaturesProps) {
  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <View style={styles.line} />
        <AppText
          size="xl"
          weight="bold"
          color={colors.ink}
          accessibilityRole="header"
        >
          {title}
        </AppText>
        <View style={styles.line} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {features.map((feature) => (
          <FeatureCard key={feature.id} feature={feature} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.lg,
    paddingTop: spacing.xl,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.brand[600],
    opacity: 0.5,
  },
  list: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  card: {
    width: CARD_WIDTH,
    alignItems: "center",
    gap: spacing.xs,
    padding: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
  },
  iconImage: {
    width: 28,
    height: 28,
  },
  centered: {
    textAlign: "center",
  },
});