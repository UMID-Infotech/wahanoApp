import { useRouter } from "expo-router";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { cardVariants, serviceGrid } from "../../../../../packages/theme/cards";
import AppText from "../../components/common/AppText";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenLayout from "../../components/layout/ScreenLayout";
import ServiceCatalogueCards, {
  catalogueLayout,
} from "../../components/services/ServiceCatalogueCards";
import {
  HOME_EMPTY_MESSAGE,
  HOME_EMPTY_TITLE,
  HOME_STALE_NOTICE,
} from "../../constants/homeConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useServices } from "../../hooks/useServices";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import type { Service } from "../../types/Service";

export default function ServicesScreen() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const paddingBottom = useContentBottomPadding();
  const state = useServices();
  const available = screenWidth - spacing.lg * 2;
  const layout = catalogueLayout(available, "grid");

  const openService = (service: Service) => {
    if (!service.slug) return;
    router.push({
      pathname: "/service/[slug]",
      params: { slug: service.slug, from: "services" },
    });
  };

  return (
    <ScreenLayout activeTab="services">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom }]}
        refreshControl={
          <RefreshControl
            refreshing={state.isRefreshing}
            onRefresh={state.refresh}
            tintColor={colors.brand[600]}
            colors={[colors.brand[600]]}
          />
        }
      >
        <AppText size="xl" weight="bold" color={colors.heading} accessibilityRole="header">
          All Services
        </AppText>
        {state.isStale && (
          <AppText size="xs" color={colors.copy[700]} accessibilityLiveRegion="polite">
            {HOME_STALE_NOTICE}
          </AppText>
        )}
        {state.status === "loading" ? (
          <View
            accessible
            accessibilityLabel="Loading services"
            accessibilityLiveRegion="polite"
            style={styles.skeletons}
          >
            {Array.from({ length: layout.columns * 2 }, (_, index) => (
              <Skeleton
                key={index}
                style={{ width: layout.width, height: cardVariants.service.minHeight }}
              />
            ))}
          </View>
        ) : state.status === "error" ? (
          <ErrorState message={state.errorMessage ?? ""} onRetry={state.retry} />
        ) : state.services.length === 0 ? (
          <EmptyState title={HOME_EMPTY_TITLE} message={HOME_EMPTY_MESSAGE} />
        ) : (
          <ServiceCatalogueCards
            services={state.services}
            width={available}
            mode="grid"
            onServicePress={openService}
          />
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.lg },
  skeletons: { flexDirection: "row", flexWrap: "wrap", gap: serviceGrid.gap },
});
