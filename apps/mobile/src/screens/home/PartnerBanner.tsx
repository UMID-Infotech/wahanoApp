import { useSession } from "../../hooks/useSession";
import { useCompany } from "../../context/CompanyContext";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import WahanoCard from "../../components/common/WahanoCard";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

export default function PartnerBanner({
  chalanPay = false,
}: {
  chalanPay?: boolean;
}) {
  const { status } = useSession();
  const navy = colors.brand[950];
  const yellow = colors.accent.yellow;
  const actionColor = chalanPay ? colors.paper : colors.brand[600];
  const brand = useCompany()?.brandName ?? "WAHANO";
  const router = useRouter();
  return (
    <WahanoCard
      variant="promotional"
      direction="row"
      style={[styles.partner, chalanPay && { backgroundColor: yellow }]}
      accessibilityLabel={
        chalanPay
          ? "Challan Pay. Open request form"
          : "Become a " + brand + " Partner. Apply"
      }
      onPress={() => {
        if (!chalanPay) return router.push("/partner-enquiry");
        if (status === "guest")
          return router.push({
            pathname: "/login",
            params: { intent: "chalan-pay" },
          });
        router.push({
          pathname: "/complaints",
          params: { intent: "chalan-pay" },
        });
      }}
    >
      <View
        style={[styles.partnerIcon, chalanPay && { backgroundColor: yellow }]}
      >
        <AppIcon
          name={chalanPay ? "receipt-outline" : "people"}
          assetPath={chalanPay ? "icons/services/chalan-pay.svg" : undefined}
          preserveAssetColors={chalanPay}
          size={45.5}
          color={chalanPay ? navy : yellow}
        />
      </View>
      <View style={styles.partnerText}>
        <AppText
          size="md"
          weight="bold"
          color={chalanPay ? navy : colors.paper}
        >
          {chalanPay ? "Request help" : "Become a"}
        </AppText>
        <View
          style={[styles.yellowChip, chalanPay && { backgroundColor: navy }]}
        >
          <AppText
            size="md"
            weight="bold"
            color={chalanPay ? colors.paper : colors.ink}
          >
            {chalanPay ? "Challan Pay" : brand + " Partner"}
          </AppText>
        </View>
      </View>
      <View
        style={[styles.applyButton, chalanPay && { backgroundColor: navy }]}
      >
        <AppText size="sm" weight="bold" color={actionColor}>
          {chalanPay ? "Open" : "Apply"}
        </AppText>
        <AppIcon name="arrow-forward" size={16} color={actionColor} />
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
