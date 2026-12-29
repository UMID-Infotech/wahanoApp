import { useCompany } from "../../context/CompanyContext";
import { cardVariants } from "../../../../../packages/theme/cards";
// apps/mobile/src/screens/home/HomeScreen.tsx
import { useRouter } from "expo-router";
import {
  RefreshControl,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import AppText from "../../components/common/AppText";
import AppIcon from "../../components/common/AppIcon";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenGradient from "../../components/layout/ScreenGradient";
import ScreenLayout from "../../components/layout/ScreenLayout";
import HeroSlider, {
  type HeroSlide,
} from "../../components/services/HeroSlider";
import ServiceCatalogueCards, {
  catalogueLayout,
} from "../../components/services/ServiceCatalogueCards";
import {
  HERO_ASPECT_RATIO,
  HOME_EMPTY_MESSAGE,
  HOME_EMPTY_TITLE,
  HOME_SERVICES_TITLE,
  HOME_STALE_NOTICE,
  SERVICE_GRID_COLUMNS,
  SERVICE_GRID_GAP,
} from "../../constants/homeConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useRemoteData } from "../../hooks/useRemoteData";
import { fetchTutorials } from "../../api/tutorials";
import TutorialPlayer from "../../components/services/TutorialPlayer";
import { useState } from "react";
import { useServices } from "../../hooks/useServices";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import type { Service } from "../../types/Service";
import BrandBanner from "../../components/common/BrandBanner";
import ServiceBannerSlider from "../../components/services/ServiceBannerSlider";
import { serviceBanners } from "../../constants/serviceBanners";
import EducationPreview from "../../components/education/EducationPreview";
import { fetchEducationVideos } from "../../api/education";
import PartnerBanner from "./PartnerBanner";
import FaqPreview from "../../components/services/FaqPreview";
import { useFaqs } from "../../hooks/useFaqs";

const SERVICE_CARD_HEIGHT = cardVariants.service.minHeight;

export default function HomeScreen() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const contentBottomPadding = useContentBottomPadding();
  const servicesState = useServices();
  const faqState = useFaqs();
  const education = useRemoteData(fetchEducationVideos);
  const tutorials = useRemoteData(fetchTutorials);
  const [playing, setPlaying] = useState<HeroSlide | null>(null);

  // Opens the page of the tapped service: /service/<slug>
  const handleServicePress = (service: Service) => {
    router.push({
      pathname: "/service/[slug]",
      params: { slug: service.slug },
    });
  };

  const refreshAll = () => {
    void servicesState.refresh();
    void tutorials.refresh();
    void education.refresh();
    void faqState.refresh();
  };

  const retryServices = () => {
    void servicesState.retry();
    // Also retry the hero if it failed too.
    if (tutorials.status === "error") void tutorials.retry();
  };

  const available = screenWidth - spacing.lg * 2;
  const cardWidth = catalogueLayout(available, "slider").width;

  const renderHero = () => {
    if (tutorials.status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel="Loading tutorials"
          style={styles.heroSkeletonWrapper}
        >
          <Skeleton style={styles.heroSkeleton} />
        </View>
      );
    }

    // Optional section: hidden when empty or when it could not load.
    if (!tutorials.data.length) return null;

    return (
      <HeroSlider
        slides={tutorials.data}
        paused={!!playing}
        onVideoPress={setPlaying}
      />
    );
  };

  const renderServices = () => {
    if (servicesState.status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel="Loading services"
          accessibilityLiveRegion="polite"
          style={styles.skeletonRow}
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
      <ServiceCatalogueCards
        services={servicesState.services}
        width={available}
        mode="slider"
        onServicePress={handleServicePress}
      />
    );
  };

  return (
    <ScreenLayout activeTab="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={
              servicesState.isRefreshing ||
              tutorials.isRefreshing ||
              education.isRefreshing ||
              faqState.isRefreshing
            }
            onRefresh={refreshAll}
            tintColor={colors.brand[600]}
            colors={[colors.brand[600]]}
          />
        }
        contentContainerStyle={{ paddingBottom: contentBottomPadding }}
      >
        <ScreenGradient
          trailing={
            <View style={styles.section}>
              <View style={styles.sectionHeading}>
                <AppText
                  size="lg"
                  weight="bold"
                  color={colors.copy[900]}
                  accessibilityRole="header"
                  style={styles.sectionTitle}
                >
                  {HOME_SERVICES_TITLE}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View all services"
                  onPress={() => router.navigate("/services")}
                  style={styles.viewAll}
                >
                  <AppText size="sm" weight="bold" color={colors.action}>
                    View All
                  </AppText>
                  <AppIcon
                    name="chevron-forward"
                    size={16}
                    color={colors.action}
                  />
                </Pressable>
              </View>
              {renderServices()}
            </View>
          }
        >
          {servicesState.isStale || tutorials.isStale ? (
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
        </ScreenGradient>
        <PartnerBanner />
        <PartnerBanner chalanPay />
        <ServiceBannerSlider slides={serviceBanners} width={available} />
        <EducationPreview videos={education.data} width={available} />
        {playing && (
          <TutorialPlayer
            videoUrl={playing.videoUrl}
            onClose={() => setPlaying(null)}
          />
        )}

        {faqState.faqs.length > 0 && <FaqPreview />}
        <View style={styles.tour}>
          <BrandBanner
            heading="Driver Connect Tour"
            tagline="Meet Drivers. Build Trust. Grow Together."
            description={
              "Taking " +
              brand +
              " directly to India's Cab Owners & Travel Agent Communities."
            }
          />
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  tour: { paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  section: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionTitle: { flex: 1 },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    minHeight: 44,
  },
  skeletonRow: {
    flexDirection: "row",
    gap: SERVICE_GRID_GAP,
    overflow: "hidden",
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
    backgroundColor: colors.paper,
    textAlign: "center",
    paddingBottom: spacing.sm,
  },
});
