import { Alert, StyleSheet, View } from "react-native";
import { colors } from "../../theme/colors";
import { spacing, radius } from "../../theme/spacing";
import { shadows } from "../../theme/shadows";
import type { ServiceFeature } from "../../types/ServiceDetails";
import type { Plan, ServicePage } from "../../utils/planDetails";
import AppText from "../common/AppText";
import AppIcon from "../common/AppIcon";
import ImageKitImage from "../common/ImageKitImage";
import Button from "../common/Button";

interface Props {
  service: ServicePage;
  plan?: Plan;
  title: string;
  tagline: string;
  banner: ServiceFeature[];
}
export default function ServiceSummaryCard({
  service,
  plan,
  title,
  tagline,
  banner,
}: Props) {
  const uri =
    plan?.media?.mobileBanner ||
    plan?.media?.mobileCard ||
    plan?.image?.hero ||
    plan?.image?.card ||
    service.image;
  const price = plan?.price;
  const validity = plan?.validityDays
    ? plan.validityDays + " days"
    : price?.period;
  const paused = service.comingSoon
    ? "Coming soon"
    : !service.purchaseEnabled
      ? "Sales paused"
      : "";
  return (
    <View style={styles.card}>
      {!!uri && (
        <ImageKitImage
          uri={uri}
          accessibilityLabel={title}
          style={styles.banner}
          resizeMode="contain"
          fallback={null}
        />
      )}
      <View style={styles.body}>
        {title !== service.name && (
          <AppText size="sm" color={colors.copy[700]}>
            {service.name}
          </AppText>
        )}
        <AppText
          size="xl"
          weight="bold"
          color={colors.heading}
          accessibilityRole="header"
        >
          {title}
        </AppText>
        {!!tagline && <AppText color={colors.copy[700]}>{tagline}</AppText>}
        {banner.map((item) => (
          <View key={item.id} style={styles.row}>
            <ImageKitImage
              uri={item.iconUri}
              style={styles.icon}
              resizeMode="contain"
              fallback={
                <AppIcon
                  name={item.iconName || "checkmark-circle"}
                  size={20}
                  color={colors.accent.green}
                />
              }
            />
            <AppText weight="semibold" size="sm" style={styles.flex}>
              {item.title}
            </AppText>
          </View>
        ))}
        {price && !price.isPlaceholder && Number.isFinite(price.totalAmount) ? (
          <View style={styles.price}>
            <View style={styles.flex}>
              <AppText weight="bold" size="xl" color={colors.heading}>
                ₹
                {price.totalAmount.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </AppText>
              {price.gstPercent > 0 && (
                <AppText size="xs">Includes {price.gstPercent}% GST</AppText>
              )}
            </View>
            {!!validity && <AppText weight="semibold">{validity}</AppText>}
          </View>
        ) : validity ? (
          <AppText>Validity · {validity}</AppText>
        ) : null}
        {plan || paused ? (
          <Button
            fullWidth
            disabled={!!paused}
            label={paused || "Purchase Now"}
            onPress={() => Alert.alert("Purchase coming soon")}
          />
        ) : null}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  card: {
    ...shadows.card,
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: colors.paper,
  },
  banner: { width: "100%", aspectRatio: 16 / 9, borderRadius: radius.lg },
  body: { gap: spacing.sm, padding: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  icon: { width: 20, height: 20 },
  flex: { flex: 1 },
  price: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    backgroundColor: colors.brand[50],
    borderRadius: radius.md,
  },
});
