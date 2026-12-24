// apps/mobile/src/components/services/ServiceCard.tsx
import { cardIcons } from "../../../../../packages/theme/cards";
import WahanoCard from "../common/WahanoCard";
import AppIcon from "../common/AppIcon";
import { StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { radius } from "../../theme/spacing";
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
  return (
    <WahanoCard
      accessible
      accessibilityLabel={service.name}
      variant={compact ? "compact" : "service"}
      width={width}
      gradientIndex={gradientIndex}
      backgroundColor={
        gradientIndex === undefined
          ? (service.tint ?? colors.brand[100])
          : undefined
      }
      onPress={onPress ? () => onPress(service) : undefined}
    >
      {service.iconName ? (
        // CDN glyph with an offline fallback.
        <View
          style={[
            styles.iconBox,
            { backgroundColor: service.iconBackground ?? colors.brand[600] },
          ]}
        >
          <AppIcon
            name={service.iconName}
            size={cardIcons.service.glyph}
            color={colors.paper}
          />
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
              size={cardIcons.service.fallback}
              color={colors.brand[600]}
            />
          )}
        </View>
      )}
      <AppText
        size="xs"
        weight="semibold"
        color={colors.copy[900]}
        numberOfLines={compact ? 3 : undefined}
        style={styles.name}
      >
        {service.name}
      </AppText>
    </WahanoCard>
  );
}

const styles = StyleSheet.create({
  iconBox: {
    width: cardIcons.service.box,
    height: cardIcons.service.box,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
  },
  iconBoxLight: {
    backgroundColor: colors.paper,
  },
  icon: {
    width: cardIcons.service.image,
    height: cardIcons.service.image,
  },
  name: {
    textAlign: "center",
  },
});
