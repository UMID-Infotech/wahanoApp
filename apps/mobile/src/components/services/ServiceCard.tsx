// apps/mobile/src/components/services/ServiceCard.tsx
import { cardFrame, getCardGradient } from "../../../../../packages/theme/driver";
import AppIcon from "../common/AppIcon";
import { Pressable, StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import type { Service } from "../../types/Service";
import AppText from "../common/AppText";
import { Image } from "expo-image";
import { useState } from "react";

interface ServiceCardProps {
  service: Service;
  width: number;
  compact?: boolean;
  gradientIndex?: number;
  // Leave empty until the service details screen exists.
  // Without it the card is not tappable (no dead buttons).
  onPress?: (service: Service) => void;
}

export default function ServiceCard({
  service,
  width,
  compact = false,
  gradientIndex,
  onPress,
}: ServiceCardProps) {
  const [failed, mark] = useState("");
  const cardStyle = [
    styles.card,
    compact && styles.compact,
    { width },
    gradientIndex === undefined
      ? { backgroundColor: service.tint ?? colors.brand[100] }
      : {
          ...cardFrame,
          backgroundColor: cardFrame.borderColor,
          backgroundImage: getCardGradient(gradientIndex),
        },
  ];

  const content = (
    <>
      {service.iconName ? (
        // CDN glyph with an offline fallback.
        <View
          style={[
            styles.iconBox,
            { backgroundColor: service.iconBackground ?? colors.brand[600] },
          ]}
        >
          <AppIcon name={service.iconName} size={28} color={colors.paper} />
        </View>
      ) : (
        // Icon image from the backend.
        <View style={[styles.iconBox, styles.iconBoxLight]}>
          {/^https?:\/\//i.test(service.icon) && failed !== service.icon ? (
            <Image
              key={service.icon}
              source={{ uri: service.icon }}
              contentFit="contain"
              cachePolicy="memory-disk"
              style={styles.icon}
              onError={() => mark(service.icon)}
            />
          ) : (
            <AppIcon
              name="shield-checkmark-outline"
              size={26}
              color={colors.brand[600]}
            />
          )}
        </View>
      )}
      <AppText
        size="xs"
        weight="semibold"
        color={colors.copy[900]}
        numberOfLines={3}
        style={styles.name}
      >
        {service.name}
      </AppText>
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={service.name} style={cardStyle}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={service.name}
      onPress={() => onPress(service)}
      style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 118,
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.lg,
  },
  compact: { minHeight: 94, padding: spacing.xs, gap: spacing.xs },
  iconBox: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
  },
  iconBoxLight: {
    backgroundColor: colors.paper,
  },
  icon: {
    width: 34,
    height: 34,
  },
  name: {
    textAlign: "center",
  },
  pressed: {
    opacity: 0.85,
  },
});
