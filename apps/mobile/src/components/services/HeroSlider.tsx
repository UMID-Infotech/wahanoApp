// apps/mobile/src/components/services/HeroSlider.tsx
import Constants from "expo-constants";
import { assetUrl } from "../../../../../packages/theme/driver";
import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

import {
  HERO_ASPECT_RATIO,
  HERO_AUTOPLAY_INTERVAL_MS,
  HERO_PLAY_LABEL,
} from "../../constants/homeConstants";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import AppText from "../common/AppText";
import ImageKitImage from "../common/ImageKitImage";

export interface HeroSlide {
  id: string;
  title: string;
  imageUri: string;
  // Banner bundled with the app (sample content). Used instead of imageUri.
  localImage?: ImageSourcePropType;
  // Tutorial video (YouTube). Empty = no play button.
  videoUrl: string;
}

interface HeroSliderProps {
  slides: HeroSlide[];
  paused?: boolean;
  // Called when the play button of a slide is tapped.
  onVideoPress?: (slide: HeroSlide) => void;
}

export default function HeroSlider({ slides, paused, onVideoPress }: HeroSliderProps) {
  const { width: screenWidth } = useWindowDimensions();
  const playUri = assetUrl(Constants.expoConfig?.extra?.imageKitEndpoint || "", "icons/common/play-button.png");
  const listRef = useRef<FlatList<HeroSlide>>(null);
  const isDragging = useRef<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  // Respect the phone's "reduce motion" setting: no auto-advance.
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    return () => subscription.remove();
  }, []);

  // Start again from the first slide when the slide list changes.
  useEffect(() => {
    setActiveIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [slides.length]);

  // Auto-advance every few seconds (not while the user is dragging).
  useEffect(() => {
    if (paused || slides.length < 2 || reduceMotion) return;
    const timer = setInterval(() => {
      if (isDragging.current) return;
      const nextIndex = (activeIndex + 1) % slides.length;
      listRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    }, HERO_AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeIndex, slides.length, reduceMotion, paused]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / screenWidth);
    if (index !== activeIndex && index >= 0 && index < slides.length) {
      setActiveIndex(index);
    }
  };

  const renderSlide = ({ item, index }: ListRenderItemInfo<HeroSlide>) => {
    const canPlay = Boolean(item.videoUrl) && Boolean(onVideoPress);

    return (
      <View style={[styles.page, { width: screenWidth }]}>
        <View
          accessible={!canPlay}
          accessibilityLabel={`${item.title}, featured ${index + 1} of ${slides.length}`}
          style={styles.card}
        >
          {item.localImage ? (
            <Image
              source={item.localImage}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <ImageKitImage
              uri={item.imageUri}
              style={styles.image}
              fallback={
                <View style={styles.fallback}>
                  <AppText size="lg" weight="bold" color={colors.paper}>
                    {item.title}
                  </AppText>
                </View>
              }
            />
          )}
          {canPlay ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${HERO_PLAY_LABEL}: ${item.title}`}
              onPress={() => onVideoPress?.(item)}
              style={({ pressed }) => [
                styles.playOverlay,
                pressed && styles.pressed,
              ]}
            >
              <ImageKitImage uri={playUri} style={styles.playButton}
                fallback={<View style={styles.playButton}><AppText size="lg" color={colors.brand[600]}>▶</AppText></View>}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View>
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(slide) => slide.id}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onScrollBeginDrag={() => {
          isDragging.current = true;
        }}
        onScrollEndDrag={() => {
          isDragging.current = false;
        }}
      />
      {slides.length > 1 ? (
        <View
          style={styles.dots}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {slides.map((slide, index) => (
            <View
              key={slide.id}
              style={[styles.dot, index === activeIndex && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: spacing.lg,
  },
  card: {
    width: "100%",
    aspectRatio: HERO_ASPECT_RATIO,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.brand[100],
  },
  image: {
    width: "100%",
    height: "100%",
  },
  playOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",

    borderRadius: radius.pill,
    backgroundColor: colors.paper,
  },
  pressed: {
    opacity: 0.8,
  },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.brand[600],
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brand[100],
  },
  dotActive: {
    width: 18,
    backgroundColor: colors.brand[600],
  },
});
