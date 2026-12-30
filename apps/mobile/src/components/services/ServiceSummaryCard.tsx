import { useState } from "react";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "../../theme/colors";
import { spacing, radius } from "../../theme/spacing";
import { shadows } from "../../theme/shadows";
import type { ServiceFeature } from "../../types/ServiceDetails";
import type { Plan, ServicePage } from "../../utils/planDetails";
import AppText from "../common/AppText";
import AppIcon from "../common/AppIcon";
import ImageKitImage from "../common/ImageKitImage";
import Button from "../common/Button";

// Match wide and 16:9 artwork without letterboxing or cropping the text.
function PlanBanner({ uri, title }: { uri: string; title: string }) {
  const [ratio, setRatio] = useState(2.2);
  const [failed, fail] = useState(false);
  if (failed) return null;
  return (
    <Image
      source={{ uri }}
      accessibilityLabel={title}
      contentFit="contain"
      style={[styles.banner, { aspectRatio: ratio }]}
      onLoad={({ source }) => {
        if (source.width && source.height)
          setRatio(source.width / source.height);
      }}
      onError={() => fail(true)}
    />
  );
}

interface Props {
  service: ServicePage;
  plan?: Plan;
  title: string;

  banner: ServiceFeature[];
}
export default function ServiceSummaryCard({
  service,
  plan,
  title,

  banner,
}: Props) {
  const router = useRouter();
  const [reviewId, setReviewId] = useState("");
  const uri =
    plan?.media?.mobileBanner ||
    plan?.media?.mobileCard ||
    plan?.image?.hero ||
    plan?.image?.card ||
    service.image;
  const review = service.code === "REVIEW_RATING";
  const rates = service.reviewPlans ?? [];
  const selectedRate = rates.find((r) => r.id === reviewId) ?? rates[0];
  const supported =
    !!service.combo || review || service.code === "SAFAR_SURAKSHA";
  const price = plan?.price;
  const validDays =
    Number.isSafeInteger(plan?.validityDays) && (plan?.validityDays ?? 0) > 0;
  const validity = validDays ? plan?.validityDays + " days" : "";
  const finalPrice =
    !!price &&
    !price.isPlaceholder &&
    validDays &&
    Number.isFinite(price.totalAmount) &&
    price.totalAmount >= 0;
  const paused = service.comingSoon
    ? "Coming soon"
    : !service.purchaseEnabled
      ? "Sales paused"
      : "";
  return (
    <View style={styles.card}>
      {!!uri && <PlanBanner key={uri} uri={uri} title={title} />}
      <View style={styles.body}>
        <AppText
          size="lg"
          weight="bold"
          color={colors.heading}
          accessibilityRole="header"
        >
          {title}
        </AppText>
        {(!!banner.length || plan) && (
          <View style={styles.summary}>
            {!!banner.length && (
              <View style={styles.points}>
                {banner.map((item) => (
                  <View key={item.id} style={styles.row}>
                    <ImageKitImage
                      uri={item.iconUri}
                      style={styles.icon}
                      resizeMode="contain"
                      fallback={
                        <AppIcon
                          name={item.iconName || "checkmark-circle"}
                          size={16}
                          color={colors.accent.green}
                        />
                      }
                    />
                    <AppText weight="semibold" size="sm" style={styles.flex}>
                      {item.title}
                    </AppText>
                  </View>
                ))}
              </View>
            )}
            {plan && !review && (
              <View style={[styles.price, !!banner.length && styles.side]}>
                {price && finalPrice ? (
                  <>
                    <AppText
                      weight="bold"
                      size="lg"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      color={colors.heading}
                      style={styles.amount}
                    >
                      ₹
                      {price.totalAmount.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </AppText>
                    {price.gstPercent > 0 && (
                      <AppText size="xs" style={styles.center}>
                        Incl. {price.gstPercent}% GST
                      </AppText>
                    )}
                  </>
                ) : (
                  <AppText weight="semibold" size="sm" style={styles.center}>
                    Price unavailable
                  </AppText>
                )}
                {!!validity && (
                  <AppText size="xs" weight="semibold" style={styles.center}>
                    {validity}
                  </AppText>
                )}
              </View>
            )}
          </View>
        )}
        {review && (
          <View style={styles.price}>
            <AppText weight="bold">Subscription plans</AppText>
            {rates.length ? (
              rates.map((rate) => (
                <Pressable
                  key={rate.id}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: selectedRate?.id === rate.id,
                  }}
                  onPress={() => setReviewId(rate.id)}
                  style={{
                    padding: 8,
                    width: "100%",
                    borderWidth: 1,
                    borderColor:
                      selectedRate?.id === rate.id
                        ? colors.heading
                        : colors.lavender,
                    borderRadius: 8,
                  }}
                >
                  <AppText size="sm">
                    {rate.name} · {rate.validityDays} days · ₹
                    {rate.totalAmount.toLocaleString("en-IN")}{" "}
                    {rate.gstPercent > 0 ? "(incl. GST)" : ""}
                  </AppText>
                </Pressable>
              ))
            ) : (
              <AppText size="sm">Price unavailable</AppText>
            )}
          </View>
        )}
        {plan || paused || review ? (
          <Button
            style={styles.cta}
            disabled={
              !supported || !!paused || (review ? !selectedRate : !finalPrice)
            }
            label={
              paused ||
              (!supported ? "Purchase unavailable" : "") ||
              ((review ? rates.length > 0 : finalPrice)
                ? "Purchase Now"
                : "Price unavailable")
            }
            onPress={() => {
              const selected = review ? selectedRate?.id : plan?.slug;
              if (supported && !paused && selected && (review || finalPrice))
                router.push({
                  pathname: "/checkout",
                  params: { slug: service.slug, plan: selected },
                });
            }}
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
  banner: { width: "100%", borderRadius: radius.lg },
  body: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
  },
  summary: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  points: { flex: 1, gap: spacing.xs },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  icon: { width: 16, height: 16 },
  flex: { flex: 1 },
  price: {
    flex: 1,
    alignItems: "center",
    padding: spacing.sm,
    backgroundColor: colors.lavender,
    borderRadius: radius.md,
    gap: 2,
  },
  side: { flex: 0, width: "36%" },
  amount: {
    maxWidth: "100%",
    borderBottomWidth: 3,
    borderBottomColor: colors.accent.yellow,
  },
  center: { textAlign: "center" },
  cta: { minHeight: 44, borderRadius: radius.md },
});
