import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { assetUrl } from "../../../../../packages/theme/driver";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { useFaqs } from "../../hooks/useFaqs";
import AppIcon from "../common/AppIcon";
import AppText from "../common/AppText";
import ImageKitImage from "../common/ImageKitImage";
import WahanoCard from "../common/WahanoCard";

export function ServiceFaqPreview({ slug }: { slug: string }) {
  const { faqs } = useFaqs(slug);
  const code = faqs[0]?.serviceCode;
  return code ? <FaqPreview serviceCode={code} /> : null;
}

export default function FaqPreview({ serviceCode }: { serviceCode?: string }) {
  const router = useRouter();
  const uri = assetUrl(
    Constants.expoConfig?.extra?.imageKitEndpoint || "",
    "icons/support/faq.png",
  );
  return (
    <WahanoCard
      direction="row"
      gradientIndex={1}
      style={styles.card}
      accessibilityLabel="FAQs. Our products, Plan, Payment & More"
      onPress={() =>
        router.push(
          serviceCode
            ? { pathname: "/faqs", params: { serviceCode } }
            : "/faqs",
        )
      }
    >
      <ImageKitImage
        uri={uri}
        resizeMode="contain"
        style={styles.icon}
        fallback={
          <AppIcon name="help-circle" size={32} color={colors.brand[800]} />
        }
      />
      <View style={styles.copy}>
        <AppText weight="bold">FAQs</AppText>
        <AppText size="sm" color={colors.copy[700]}>
          Our products, Plan, Payment &amp; More
        </AppText>
      </View>
      <AppIcon name="arrow-forward" size={22} color={colors.brand[800]} />
    </WahanoCard>
  );
}
const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    minHeight: 60,
  },
  icon: { width: 32, height: 32 },
  copy: { flex: 1 },
});
