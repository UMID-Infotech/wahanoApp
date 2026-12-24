// apps/mobile/src/components/services/ServiceSummaryCard.tsx
import AppIcon from "../common/AppIcon";
import Button from "../common/Button";
import { Alert, Image, StyleSheet, View } from "react-native";

import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { shadows } from "../../theme/shadows";
import type { ServiceDetails } from "../../types/ServiceDetails";
import AppText from "../common/AppText";
import ImageKitImage from "../common/ImageKitImage";

const BANNER_ASPECT_RATIO = 2.22; // width / height (matches the design)

interface ServiceSummaryCardProps {
  details: ServiceDetails;
}

// Top card of the service page: banner, check-list and price.
export default function ServiceSummaryCard({
  details,
}: ServiceSummaryCardProps) {
  const { price, highlights } = details;

  return (
    <View style={[styles.card, shadows.card]}>
      <View style={styles.banner}>
        {details.bannerSource ? (
          <Image
            source={details.bannerSource}
            style={styles.bannerImage}
            resizeMode="cover"
            accessibilityLabel={details.name}
          />
        ) : (
          <ImageKitImage
            uri={details.bannerUri}
            style={styles.bannerImage}
            accessibilityLabel={details.name}
            fallback={
              <View style={styles.bannerFallback}>
                <AppText size="xl" weight="bold" color={colors.paper}>
                  {details.name}
                </AppText>
              </View>
            }
          />
        )}
      </View>

      {highlights.length > 0 || price ? (
        <View style={styles.footerRow}>
          <View style={styles.highlights}>
            {highlights.map((text) => (
              <View key={text} style={styles.highlightRow}>
                <AppIcon
                  name="checkmark-circle"
                  size={18}
                  color={colors.accent.green}
                />
                <AppText
                  size="sm"
                  weight="semibold"
                  color={colors.copy[900]}
                  style={styles.highlightText}
                >
                  {text}
                </AppText>
              </View>
            ))}
          </View>

          {price ? (
            <>
              <View style={styles.divider} />
              <View
                accessible
                accessibilityLabel={`${price.prefix} ${price.amountText} ${price.periodText}`}
                style={styles.priceBox}
              >
                <AppText size="sm" weight="bold" color={colors.copy[900]}>
                  {price.prefix}
                </AppText>
                <View style={styles.priceLine}>
                  <AppText size="xl" weight="bold" color={colors.ink}>
                    {price.amountText}
                  </AppText>
                  <AppText size="sm" weight="bold" color={colors.copy[900]}>
                    {price.periodText}
                  </AppText>
                </View>
                <View style={styles.priceUnderline} />
              </View>
            </>
          ) : null}
        </View>
      ) : null}
      <Button
        fullWidth
        label="Purchase Now"
        onPress={() => Alert.alert("Purchase coming soon")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.paper,
  },
  banner: {
    width: "100%",
    aspectRatio: BANNER_ASPECT_RATIO,
    overflow: "hidden",
    borderRadius: radius.lg,
    backgroundColor: colors.brand[100],
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  bannerFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.brand[600],
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.lg,
  },
  highlights: {
    flex: 1,
    gap: spacing.sm,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  highlightText: {
    flex: 1,
    fontStyle: "italic",
  },
  divider: {
    alignSelf: "stretch",
    width: 1,
    backgroundColor: colors.brand[100],
  },
  priceBox: {
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
  },
  priceLine: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  priceUnderline: {
    width: "90%",
    height: 4,
    marginTop: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.accent.yellow,
  },
});