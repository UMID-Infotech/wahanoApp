import Constants from "expo-constants";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { assetUrl, sharedArtwork } from "../../../../../packages/theme/driver";
import type { EducationVideo } from "../../api/education";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import AppIcon from "../common/AppIcon";
import AppText from "../common/AppText";
import ImageKitImage from "../common/ImageKitImage";
import WahanoCard from "../common/WahanoCard";

const heading = "Driver Info Reels";
const subtitle = "Driving, Safety, Rules & Earning Tips";

export default function EducationPreview({
  videos,
  width,
}: {
  videos: EducationVideo[];
  width: number;
}) {
  const router = useRouter();
  if (!videos.length) return null;
  const bg = assetUrl(
    Constants.expoConfig?.extra?.imageKitEndpoint || "",
    sharedArtwork.lavenderIce,
  );
  const size = Math.max(32, Math.min(64, Math.floor(width * 0.151)));
  const compact = width < 330;
  return (
    <WahanoCard
      direction="row"
      style={styles.card}
      backgroundColor={colors.lavender}
      accessibilityLabel={heading + ". View educational videos"}
      onPress={() => router.push("/educational-videos")}
    >
      {!!bg && (
        <Image
          source={{ uri: bg }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          accessible={false}
        />
      )}
      <AppIcon
        name="film-outline"
        size={compact ? 20 : 26}
        color={colors.accent.violet}
      />
      <View style={styles.copy}>
        <AppText size="sm" weight="bold" color={colors.heading}>
          {heading}
        </AppText>
        <AppText size="xs" color={colors.copy[700]}>
          {subtitle}
        </AppText>
      </View>
      {videos.slice(0, 3).map((video) => (
        <View
          key={video.id}
          style={[styles.thumb, { width: size, height: size * 0.8 }]}
        >
          <ImageKitImage
            uri={video.thumbnail}
            style={styles.image}
            fallback={
              <AppIcon
                name="play-circle"
                size={20}
                color={colors.accent.violet}
              />
            }
          />
        </View>
      ))}
      <AppIcon
        name="chevron-forward-circle"
        size={22}
        color={colors.accent.violet}
      />
    </WahanoCard>
  );
}
const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    alignItems: "center",
    overflow: "hidden",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.lg,
  },
  copy: { flex: 1, gap: 2 },
  thumb: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: radius.sm,
    backgroundColor: colors.paper,
  },
  image: { width: "100%", height: "100%" },
});
