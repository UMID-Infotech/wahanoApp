import { tileWidth } from "../../../../../packages/theme/driver";
// apps/mobile/src/screens/home/HomeScreen.tsx
import { useRouter } from "expo-router";
import {
  Alert,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import AppText from "../../components/common/AppText";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenLayout from "../../components/layout/ScreenLayout";
import HeroSlider, {
  type HeroSlide,
} from "../../components/services/HeroSlider";
import ServiceCard from "../../components/services/ServiceCard";
import {
  HERO_ASPECT_RATIO,
  HOME_EMPTY_MESSAGE,
  HOME_EMPTY_TITLE,
  HOME_FIXTURE_LABEL,
  HOME_SERVICES_TITLE,
  HOME_STALE_NOTICE,
  SERVICE_GRID_COLUMNS,
  SERVICE_GRID_GAP,
  USE_HOME_FIXTURES,
  VIDEO_OPEN_ERROR_MESSAGE,
  VIDEO_OPEN_ERROR_TITLE,
} from "../../constants/homeConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useFeaturedPlans } from "../../hooks/useFeaturedPlans";
import { useServices } from "../../hooks/useServices";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import type { Service } from "../../types/Service";
import HomeFixtureSections from "./HomeFixtureSections";

const SERVICE_CARD_HEIGHT = 112;

export default function HomeScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const contentBottomPadding = useContentBottomPadding();
  const servicesState = useServices();
  const plansState = useFeaturedPlans();

  // Opens the page of the tapped service: /service/<slug>
  const handleServicePress = (service: Service) => {
    router.push({
      pathname: "/service/[slug]",
      params: { slug: service.slug },
    });
  };

  const handleVideoPress = (slide: HeroSlide) => {
    Linking.openURL(slide.videoUrl).catch(() => {
      Alert.alert(VIDEO_OPEN_ERROR_TITLE, VIDEO_OPEN_ERROR_MESSAGE);
    });
  };

  const refreshAll = () => {
    void servicesState.refresh();
    void plansState.refresh();
  };

  const retryServices = () => {
    void servicesState.retry();
    // Also retry the hero if it failed too.
    if (plansState.status === "error") void plansState.retry();
  };

  const available = screenWidth - spacing.lg * 2;
  const cardWidth = tileWidth(
    available,
    SERVICE_GRID_COLUMNS,
    SERVICE_GRID_GAP,
  );
  const compactWidth = tileWidth(
    available,
    available >= 350 ? 5 : 4,
    SERVICE_GRID_GAP,
  );

  // Hero slides = plans ticked as "Featured plan" in Admin.
  const heroSlides: HeroSlide[] = plansState.plans.map((plan) => ({
    id: plan.id,
    title: plan.name,
    imageUri: plan.bannerUri,
    localImage: plan.bannerSource,
    videoUrl: plan.videoUrl,
  }));

  // Development builds only: explains why the hero is not visible.
  const renderHeroHint = () => {
    if (!__DEV__) return null;
    let hint: string | null = null;
    if (plansState.status === "error") {
      hint = `plans request failed (${plansState.errorDetail ?? "unknown"})`;
    } else if (plansState.status === "success" && heroSlides.length === 0) {
      hint =
        "no active plan is ticked 'Featured plan' (Admin > Plans & Services), or the Safar service is hidden on the website.";
    }
    if (!hint) return null;
    return (
      <AppText size="xs" color={colors.copy[400]} style={styles.devHint}>
        DEV: Hero hidden - {hint}
      </AppText>
    );
  };

  const renderHero = () => {
    if (plansState.status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel="Loading featured plans"
          style={styles.heroSkeletonWrapper}
        >
          <Skeleton style={styles.heroSkeleton} />
        </View>
      );
    }

    // Optional section: hidden when empty or when it could not load.
    if (heroSlides.length === 0) return renderHeroHint();

    return <HeroSlider slides={heroSlides} onVideoPress={handleVideoPress} />;
  };

  const renderServices = () => {
    if (servicesState.status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel="Loading services"
          accessibilityLiveRegion="polite"
          style={styles.grid}
        >
          {Array.from({ length: SERVICE_GRID_COLUMNS }, (_, index) => (
            <Skeleton
              key={index}
              style={{ width: cardWidth, height: SERVICE_CARD_HEIGHT }}
            />
          ))}
        </View>
      );
    }

    if (servicesState.status === "error") {
      return (
        <View>
          <ErrorState
            message={servicesState.errorMessage ?? ""}
            onRetry={retryServices}
          />
          {__DEV__ ? (
            <AppText size="xs" color={colors.copy[400]} style={styles.devHint}>
              DEV: services request failed (
              {servicesState.errorDetail ?? "unknown"})
            </AppText>
          ) : null}
        </View>
      );
    }

    if (servicesState.services.length === 0) {
      return (
        <EmptyState title={HOME_EMPTY_TITLE} message={HOME_EMPTY_MESSAGE} />
      );
    }

    return (
      <View style={styles.grid}>
        {servicesState.services.map((service, index) => (
          <ServiceCard
            key={service.id}
            service={service}
            compact={index >= SERVICE_GRID_COLUMNS}
            width={index >= SERVICE_GRID_COLUMNS ? compactWidth : cardWidth}
            // A service without a slug has no page to open.
            onPress={service.slug ? handleServicePress : undefined}
          />
        ))}
      </View>
    );
  };

  return (
    <ScreenLayout activeTab="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={servicesState.isRefreshing || plansState.isRefreshing}
            onRefresh={refreshAll}
            tintColor={colors.brand[600]}
            colors={[colors.brand[600]]}
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: contentBottomPadding },
        ]}
      >
        {USE_HOME_FIXTURES ? (
          <AppText
            size="xs"
            weight="semibold"
            color={colors.copy[400]}
            style={styles.staleNotice}
          >
            {HOME_FIXTURE_LABEL}
          </AppText>
        ) : null}

        {servicesState.isStale || plansState.isStale ? (
          <AppText
            size="xs"
            color={colors.copy[700]}
            accessibilityLiveRegion="polite"
            style={styles.staleNotice}
          >
            {HOME_STALE_NOTICE}
          </AppText>
        ) : null}

        {renderHero()}

        <View style={styles.section}>
          {/* "View all" is hidden until the Services screen exists. */}
          <AppText
            size="lg"
            weight="bold"
            color={colors.copy[900]}
            accessibilityRole="header"
          >
            {HOME_SERVICES_TITLE}
          </AppText>
          {renderServices()}
        </View>

        {/* Fixture sections: development builds only. Not in release builds. */}
        {__DEV__ ? <HomeFixtureSections /> : null}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
  },
  section: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SERVICE_GRID_GAP,
  },
  heroSkeletonWrapper: {
    paddingHorizontal: spacing.lg,
  },
  heroSkeleton: {
    width: "100%",
    aspectRatio: HERO_ASPECT_RATIO,
    borderRadius: radius.lg,
  },
  devHint: {
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  staleNotice: {
    textAlign: "center",
    paddingBottom: spacing.sm,
  },
});
