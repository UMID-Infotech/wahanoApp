import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import {
  fetchEducationCategories,
  fetchEducationVideos,
  type EducationVideo,
} from "../api/education";
import AppIcon from "../components/common/AppIcon";
import AppText from "../components/common/AppText";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import ImageKitImage from "../components/common/ImageKitImage";
import WahanoCard from "../components/common/WahanoCard";
import ScreenLayout from "../components/layout/ScreenLayout";
import TutorialPlayer from "../components/services/TutorialPlayer";
import { useContentBottomPadding } from "../hooks/useContentBottomPadding";
import { useRemoteData } from "../hooks/useRemoteData";
import { colors } from "../theme/colors";
import { radius, spacing } from "../theme/spacing";

function VideoCard({
  video,
  index,
  category,
  onPress,
}: {
  video: EducationVideo;
  index: number;
  category: string;
  onPress: () => void;
}) {
  return (
    <WahanoCard
      direction="row"
      gradientIndex={index}
      style={styles.video}
      accessibilityLabel={`Play ${video.title}, episode ${video.episode}, ${category}, ${video.duration}`}
      onPress={onPress}
    >
      <View style={styles.thumb}>
        <ImageKitImage
          uri={video.thumbnail}
          style={StyleSheet.absoluteFill}
          fallback={null}
        />
        <View style={styles.play}>
          <AppIcon name="play" size={18} color={colors.paper} />
        </View>
        <View style={styles.duration}>
          <AppText size="xs" weight="semibold" color={colors.paper}>
            {video.duration}
          </AppText>
        </View>
      </View>
      <View style={styles.copy}>
        <AppText size="xs" weight="semibold" color={colors.heading}>
          Episode {video.episode} · {category}
        </AppText>
        <AppText weight="bold" numberOfLines={3}>
          {video.title}
        </AppText>
        {!!video.description && (
          <AppText size="sm" color={colors.copy[700]} numberOfLines={2}>
            {video.description}
          </AppText>
        )}
      </View>
    </WahanoCard>
  );
}

export default function EducationalVideos() {
  const router = useRouter();
  const paddingBottom = useContentBottomPadding();
  const videos = useRemoteData(fetchEducationVideos);
  const categories = useRemoteData(fetchEducationCategories);
  const list = useRef<FlatList<EducationVideo>>(null);
  const [selected, select] = useState("");
  const [open, setOpen] = useState(false);
  const [playing, play] = useState<string | null>(null);
  const labels = new Map(categories.data.map((c) => [c.id, c.label]));
  // Keep videos accessible if category labels are temporarily unavailable.
  for (const video of videos.data) {
    if (!labels.has(video.category))
      labels.set(video.category, video.category.replace(/-/g, " "));
  }
  const options = [
    { id: "", label: "All" },
    ...Array.from(labels, ([id, label]) => ({ id, label })),
  ];
  const active = labels.has(selected) ? selected : "";
  const visible = active
    ? videos.data.filter((v) => v.category === active)
    : videos.data;
  return (
    <ScreenLayout activeTab="home">
      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
          hitSlop={8}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        >
          <AppIcon name="arrow-back" size={24} color={colors.heading} />
        </Pressable>
        <AppText
          size="xl"
          weight="bold"
          accessibilityRole="header"
          color={colors.heading}
          style={styles.title}
        >
          Educational Videos
        </AppText>
      </View>
      <FlatList
        ref={list}
        data={visible}
        keyExtractor={(v) => v.id}
        contentContainerStyle={[styles.list, { paddingBottom }]}
        refreshing={videos.isRefreshing || categories.isRefreshing}
        onRefresh={() => {
          void videos.refresh();
          void categories.refresh();
        }}
        ListHeaderComponent={
          <View style={styles.filters}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              style={styles.filter}
              onPress={() => setOpen(!open)}
            >
              <AppText weight="semibold" style={styles.title}>
                Category · {labels.get(active) ?? "All"}
              </AppText>
              <AppIcon
                name={open ? "chevron-up" : "chevron-down"}
                size={18}
                color={colors.heading}
              />
            </Pressable>
            {open &&
              options.map((o) => (
                <Pressable
                  key={o.id || "all"}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active === o.id }}
                  style={[styles.option, active === o.id && styles.selected]}
                  onPress={() => {
                    select(o.id);
                    setOpen(false);
                    list.current?.scrollToOffset({
                      offset: 0,
                      animated: false,
                    });
                  }}
                >
                  <AppText weight={active === o.id ? "bold" : "regular"}>
                    {o.label}
                  </AppText>
                  {active === o.id && (
                    <AppIcon
                      name="checkmark"
                      size={20}
                      color={colors.heading}
                    />
                  )}
                </Pressable>
              ))}
            {(videos.isStale ||
              categories.isStale ||
              categories.status === "error") && (
              <AppText size="sm">
                Some details could not refresh. Pull down to retry.
              </AppText>
            )}
          </View>
        }
        ListEmptyComponent={
          videos.status === "loading" ? (
            <ActivityIndicator
              accessibilityLabel="Loading videos"
              color={colors.heading}
            />
          ) : videos.status === "error" ? (
            <ErrorState
              message={videos.errorMessage || "Unable to load videos."}
              onRetry={videos.retry}
            />
          ) : (
            <EmptyState
              title={
                active
                  ? "No videos in this category"
                  : "No videos available yet"
              }
              message={
                active
                  ? "Choose All to see other videos."
                  : "Pull down to refresh."
              }
            />
          )
        }
        renderItem={({ item, index }) => (
          <VideoCard
            video={item}
            index={index}
            category={labels.get(item.category) ?? item.category}
            onPress={() => play(item.youtubeUrl)}
          />
        )}
      />
      {playing && (
        <TutorialPlayer videoUrl={playing} onClose={() => play(null)} />
      )}
    </ScreenLayout>
  );
}
const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { flex: 1 },
  list: { paddingHorizontal: spacing.lg },
  filters: { marginBottom: spacing.lg, gap: spacing.xs },
  filter: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.brand[200],
    borderRadius: radius.md,
    backgroundColor: colors.brand[50],
    minHeight: 48,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    minHeight: 44,
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: colors.lavender },
  video: { marginBottom: spacing.md, alignItems: "center", gap: spacing.md },
  thumb: {
    width: "39%",
    aspectRatio: 1.35,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.heading,
    alignItems: "center",
    justifyContent: "center",
  },
  play: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.heading,
    alignItems: "center",
    justifyContent: "center",
  },
  duration: {
    position: "absolute",
    bottom: 3,
    right: 3,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.ink,
    borderRadius: spacing.xs,
  },
  copy: { flex: 1, gap: spacing.xs },
});
