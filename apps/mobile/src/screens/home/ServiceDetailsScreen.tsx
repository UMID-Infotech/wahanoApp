// apps/mobile/src/screens/home/ServiceDetailsScreen.tsx
import { ScrollView, StyleSheet, View } from "react-native";

import AppText from "../../components/common/AppText";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenLayout from "../../components/layout/ScreenLayout";
import FaqList from "../../components/services/FaqList";
import PlanFeatures from "../../components/services/PlanFeatures";
import ServiceSummaryCard from "../../components/services/ServiceSummaryCard";
import {
  HOME_FIXTURE_LABEL,
  USE_HOME_FIXTURES,
} from "../../constants/homeConstants";
import {
  SERVICE_ERROR_MESSAGE,
  SERVICE_LOADING_LABEL,
  SERVICE_UNAVAILABLE_MESSAGE,
  SERVICE_UNAVAILABLE_TITLE,
} from "../../constants/serviceDetailsConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useServiceDetails } from "../../hooks/useServiceDetails";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

interface ServiceDetailsScreenProps {
  slug: string;
}

// The blue band behind the top of the summary card.
const BAND_HEIGHT = 64;
const CARD_OVERLAP = 40;

export default function ServiceDetailsScreen({
  slug,
}: ServiceDetailsScreenProps) {
  const contentBottomPadding = useContentBottomPadding();
  const { status, details, retry } = useServiceDetails(slug);

  const renderBody = () => {
    if (status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel={SERVICE_LOADING_LABEL}
          accessibilityLiveRegion="polite"
          style={styles.skeletons}
        >
          <Skeleton style={styles.summarySkeleton} />
          <Skeleton style={styles.featuresSkeleton} />
        </View>
      );
    }

    if (status === "error") {
      return <ErrorState message={SERVICE_ERROR_MESSAGE} onRetry={retry} />;
    }

    // No page for this service: say so instead of showing an empty screen.
    if (!details) {
      return (
        <View>
          <EmptyState
            title={SERVICE_UNAVAILABLE_TITLE}
            message={SERVICE_UNAVAILABLE_MESSAGE}
          />
          {/* Development builds only: shows which page was looked for. */}
          {__DEV__ ? (
            <AppText size="xs" color={colors.copy[400]} style={styles.devHint}>
              DEV: no service page found for slug "{slug}"
            </AppText>
          ) : null}
        </View>
      );
    }

    return (
      <>
        <ServiceSummaryCard details={details} />

        {/* Optional sections are hidden when they have no data. */}
        {details.features.length > 0 ? (
          <PlanFeatures
            title={details.featuresTitle}
            features={details.features}
          />
        ) : null}

        {details.faqs.length > 0 ? (
          <View style={styles.faqSection}>
            <AppText
              size="xl"
              weight="bold"
              color={colors.ink}
              accessibilityRole="header"
              style={styles.faqTitle}
            >
              {details.faqsTitle}
            </AppText>
            <FaqList faqs={details.faqs} />
          </View>
        ) : null}
      </>
    );
  };

  return (
    <ScreenLayout activeTab="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: contentBottomPadding }}
      >
        <View style={styles.band} />
        <View style={styles.body}>{renderBody()}</View>

        {USE_HOME_FIXTURES ? (
          <AppText
            size="xs"
            weight="semibold"
            color={colors.copy[400]}
            style={styles.fixtureLabel}
          >
            {HOME_FIXTURE_LABEL}
          </AppText>
        ) : null}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  band: {
    height: BAND_HEIGHT,
    backgroundColor: colors.brand[600],
  },
  body: {
    marginTop: -CARD_OVERLAP,
  },
  skeletons: {
    gap: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  summarySkeleton: {
    height: 260,
    borderRadius: radius.xl,
  },
  featuresSkeleton: {
    height: 130,
    borderRadius: radius.lg,
  },
  faqSection: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  faqTitle: {
    fontStyle: "italic",
  },
  devHint: {
    textAlign: "center",
    paddingHorizontal: spacing.lg,
  },
  fixtureLabel: {
    textAlign: "center",
    paddingTop: spacing.xl,
  },
});