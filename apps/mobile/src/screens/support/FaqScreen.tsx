// apps/mobile/src/screens/support/FaqScreen.tsx
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import AppText from "../../components/common/AppText";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenLayout from "../../components/layout/ScreenLayout";
import FaqList from "../../components/services/FaqList";
import {
  FAQ_EMPTY_MESSAGE,
  FAQ_EMPTY_TITLE,
  FAQ_LOADING_LABEL,
  FAQ_PAGE_TITLE,
} from "../../constants/faqConstants";
import {
  HOME_FIXTURE_LABEL,
  USE_HOME_FIXTURES,
} from "../../constants/homeConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useFaqs } from "../../hooks/useFaqs";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

const SKELETON_ROWS = 5;

export default function FaqScreen() {
  const contentBottomPadding = useContentBottomPadding();
  const { status, faqs, errorMessage, isRefreshing, retry, refresh } =
    useFaqs();

  const renderBody = () => {
    if (status === "loading") {
      return (
        <View
          accessible
          accessibilityLabel={FAQ_LOADING_LABEL}
          accessibilityLiveRegion="polite"
          style={styles.skeletons}
        >
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <Skeleton key={index} style={styles.skeletonRow} />
          ))}
        </View>
      );
    }

    if (status === "error") {
      return <ErrorState message={errorMessage ?? ""} onRetry={retry} />;
    }

    if (faqs.length === 0) {
      return (
        <EmptyState title={FAQ_EMPTY_TITLE} message={FAQ_EMPTY_MESSAGE} />
      );
    }

    return <FaqList faqs={faqs} variant="card" />;
  };

  return (
    <ScreenLayout activeTab="home">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.brand[600]}
            colors={[colors.brand[600]]}
          />
        }
        contentContainerStyle={[
          styles.content,
          { paddingBottom: contentBottomPadding },
        ]}
      >
        <AppText
          size="xl"
          weight="bold"
          color={colors.ink}
          accessibilityRole="header"
          style={styles.title}
        >
          {FAQ_PAGE_TITLE}
        </AppText>

        {renderBody()}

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
  content: {
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    fontStyle: "italic",
  },
  skeletons: {
    gap: spacing.md,
  },
  skeletonRow: {
    height: 52,
    borderRadius: radius.lg,
  },
  fixtureLabel: {
    textAlign: "center",
  },
});