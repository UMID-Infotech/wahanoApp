import BrandBanner from "../../components/common/BrandBanner";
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

function PartnerBanner() {
  return (
    <View style={styles.partner}>
      <View style={styles.partnerIcon}>
        <AppIcon name="people" size={26} color={colors.accent.yellow} />
      </View>
      <View style={styles.partnerText}>
        <AppText size="md" weight="bold" color={colors.paper}>
          Become a
        </AppText>
        <View style={styles.yellowChip}>
          <AppText size="md" weight="bold" color={colors.ink}>
            Wahano Partner
          </AppText>
        </View>
      </View>
      <View style={styles.applyButton}>
        <AppText size="sm" weight="bold" color={colors.brand[600]}>
          Apply
        </AppText>
        <AppIcon name="arrow-forward" size={16} color={colors.brand[600]} />
      </View>
    </View>
  );
}

function ReputationCard() {
  return (
    <View style={styles.card}>
      <View style={styles.reputationText}>
        <AppText size="lg" weight="bold" color={colors.copy[900]}>
          Apni Driver
        </AppText>
        <View style={styles.blueChip}>
          <AppText size="md" weight="bold" color={colors.paper}>
            Reputation Pass
          </AppText>
        </View>
        <View style={styles.checkRow}>
          <AppIcon
            name="checkmark-circle"
            size={20}
            color={colors.accent.green}
          />
          <AppText size="sm" weight="semibold" color={colors.copy[700]}>
            Zyada Booking Paayen
          </AppText>
        </View>
      </View>
      <View style={styles.reputationImage}>
        <AppIcon name="person" size={40} color={colors.brand[600]} />
      </View>
    </View>
  );
}

function InfoReels() {
  return (
    <View style={[styles.card, styles.row]}>
      <AppIcon name="play-circle" size={28} color={colors.brand[600]} />
      <View style={styles.flex}>
        <AppText size="sm" weight="bold" color={colors.copy[900]}>
          Driver Info Reels
        </AppText>
        <AppText size="xs" color={colors.copy[400]}>
          Driving, Safety, Sales & Earning Tips
        </AppText>
      </View>
      <View style={styles.thumbs}>
        <View style={styles.thumb} />
        <View style={styles.thumb} />
        <View style={styles.thumb} />
      </View>
      <AppIcon name="chevron-forward" size={20} color={colors.brand[600]} />
    </View>
  );
}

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
      <PartnerBanner />
      <BrandBanner
        heading="Driver Connect Tour"
        tagline="Meet Drivers. Build Trust. Grow Together."
        description="Taking Wahano directly to India's Cab Owners & Travel Agent Communities."
      />
      <ReputationCard />
      <InfoReels />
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
  partner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brand[950],
  },
  partnerIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.brand[900],
  },
  partnerText: {
    flex: 1,
    gap: spacing.xs,
  },
  yellowChip: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.accent.yellow,
  },
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    minHeight: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.paper,
  },
  reputationText: {
    gap: spacing.sm,
    paddingRight: 96,
  },
  blueChip: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.brand[600],
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  reputationImage: {
    position: "absolute",
    right: spacing.lg,
    bottom: 0,
    width: 88,
    height: 88,
    alignItems: "center",
    justifyContent: "center",
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.paper,
  },
  thumbs: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  thumb: {
    width: 28,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
  },
});
