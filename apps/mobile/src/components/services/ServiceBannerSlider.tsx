import Constants from "expo-constants";
import { Image } from "expo-image";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { assetUrl } from "../../../../../packages/theme/driver";
import type { ServiceBanner } from "../../constants/serviceBanners";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import AppIcon from "../common/AppIcon";
import AppText from "../common/AppText";
import WahanoCard from "../common/WahanoCard";

function Slide({ slide, width }: { slide: ServiceBanner; width: number }) {
  const endpoint = Constants.expoConfig?.extra?.imageKitEndpoint || "";
  const background = assetUrl(endpoint, slide.background);
  const illustration = assetUrl(endpoint, slide.illustration);
  const [failed, setFailed] = useState("");
  const showArt = !!illustration && failed !== illustration;
  return (
    <WahanoCard
      variant="promotional"
      width={width}
      backgroundColor={colors.lavender}
      style={[styles.card, { minHeight: width / 2.25 }]}
    >
      {!!background && (
        <Image
          source={{ uri: background }}
          style={StyleSheet.absoluteFill}
          accessible={false}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      )}
      {showArt && (
        <Image
          source={{ uri: illustration }}
          contentFit="contain"
          contentPosition="bottom right"
          style={styles.driver}
          accessible={false}
          cachePolicy="memory-disk"
          onError={() => setFailed(illustration)}
        />
      )}
      <View style={[styles.copy, showArt && styles.withArt]}>
        <AppText weight="bold" color={colors.ink}>
          {slide.title}
        </AppText>
        <View style={styles.chip}>
          <AppText
            size="lg"
            weight="bold"
            color={colors.paper}
            style={styles.italic}
          >
            {slide.headline}
          </AppText>
        </View>
        {slide.points.map((point) => (
          <View key={point} style={styles.row}>
            <AppIcon
              name="checkmark-circle"
              size={16}
              color={colors.accent.green}
            />
            <AppText
              size="xs"
              weight="semibold"
              color={colors.ink}
              style={styles.point}
            >
              {point}
            </AppText>
          </View>
        ))}
      </View>
    </WahanoCard>
  );
}

export default function ServiceBannerSlider({
  slides,
  width,
}: {
  slides: readonly ServiceBanner[];
  width: number;
}) {
  const [page, setPage] = useState(0);
  if (!slides.length || width <= 0) return null;
  const multiple = slides.length > 1;
  return (
    <View style={[styles.wrapper, { width }]}>
      <ScrollView
        horizontal
        pagingEnabled
        scrollEnabled={multiple}
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: Math.min(page, slides.length - 1) * width, y: 0 }}
        onMomentumScrollEnd={({ nativeEvent }) =>
          setPage(
            Math.max(
              0,
              Math.min(
                slides.length - 1,
                Math.round(nativeEvent.contentOffset.x / width),
              ),
            ),
          )
        }
      >
        {slides.map((slide) => (
          <Slide key={slide.id} slide={slide} width={width} />
        ))}
      </ScrollView>
      {multiple && (
        <View style={styles.dots}>
          {slides.map((slide, i) => (
            <View
              key={slide.id}
              style={[
                styles.dot,
                i === Math.min(page, slides.length - 1) && styles.active,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignSelf: "center", marginTop: spacing.lg, gap: spacing.sm },
  card: {
    overflow: "hidden",
    justifyContent: "center",
    padding: 0,
    borderRadius: radius.lg,
  },
  driver: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: "46%",
    height: "96%",
  },
  copy: { padding: spacing.lg, gap: spacing.xs },
  withArt: { width: "54%", paddingRight: spacing.xs },
  chip: {
    alignSelf: "flex-start",
    backgroundColor: colors.brand[600],
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  italic: { fontStyle: "italic" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  point: { flex: 1, fontStyle: "italic" },
  dots: { flexDirection: "row", gap: spacing.xs, justifyContent: "center" },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brand[100],
  },
  active: { width: 16, backgroundColor: colors.brand[600] },
});
