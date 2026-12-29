import { useCompany } from "../../context/CompanyContext";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import WahanoCard from "../../components/common/WahanoCard";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

export default function PartnerBanner() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const router = useRouter();
  return (
    <WahanoCard
      variant="promotional"
      direction="row"
      style={styles.partner}
      accessibilityLabel={"Become a " + brand + " Partner. Apply"}
      onPress={() => router.push("/partner-enquiry")}
    >
      <View style={styles.partnerIcon}>
        <AppIcon name="people" size={26} color={colors.accent.yellow} />
      </View>
      <View style={styles.partnerText}>
        <AppText size="md" weight="bold" color={colors.paper}>
          Become a
        </AppText>
        <View style={styles.yellowChip}>
          <AppText size="md" weight="bold" color={colors.ink}>
            {brand} Partner
          </AppText>
        </View>
      </View>
      <View style={styles.applyButton}>
        <AppText size="sm" weight="bold" color={colors.brand[600]}>
          Apply
        </AppText>
        <AppIcon name="arrow-forward" size={16} color={colors.brand[600]} />
      </View>
    </WahanoCard>
  );
}

const styles = StyleSheet.create({
  partner: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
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
});
