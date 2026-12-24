// apps/mobile/src/screens/support/FaqScreen.tsx
import { Pressable, TextInput, Keyboard, StyleSheet, View } from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { faqCategories, filterFaqs } from "../../utils/faqFilters";
import AppIcon from "../../components/common/AppIcon";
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
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useFaqs } from "../../hooks/useFaqs";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";

const SKELETON_ROWS = 5;

export default function FaqScreen() {
  const { serviceCode } = useLocalSearchParams<{ serviceCode?: string }>();
  return <FaqBrowser key={serviceCode} initialCode={serviceCode || null} />;
}

function FaqBrowser({ initialCode }: { initialCode: string | null }) {
  const router = useRouter();
  const [selected, select] = useState(initialCode);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const contentBottomPadding = useContentBottomPadding();
  const { status, faqs, errorMessage, isRefreshing, retry, refresh } =
    useFaqs();

  const categories = faqCategories(faqs);
  const visible = filterFaqs(faqs, selected, search);
  const renderEmpty = () => {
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
      return <EmptyState title={FAQ_EMPTY_TITLE} message={FAQ_EMPTY_MESSAGE} />;
    }

    return (
      <EmptyState
        title="No matching FAQs"
        message="Try another search or select All."
      />
    );
  };

  const filters = (
    <View style={styles.filters}>
      <TextInput
        accessibilityLabel="Search FAQs"
        placeholder="Search FAQs"
        placeholderTextColor={colors.copy[700]}
        value={search}
        onChangeText={setSearch}
        onFocus={() => setOpen(false)}
        style={styles.field}
        returnKeyType="search"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.field}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(!open);
        }}
      >
        <AppText weight="semibold" style={styles.flex}>
          Category · {categories.get(selected) ?? selected}
        </AppText>
        <AppIcon
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.heading}
        />
      </Pressable>
      {open &&
        Array.from(categories, ([code, label]) => (
          <Pressable
            key={JSON.stringify(code)}
            accessibilityRole="button"
            accessibilityState={{ selected: selected === code }}
            style={[styles.option, selected === code && styles.selected]}
            onPress={() => {
              select(code);
              setOpen(false);
            }}
          >
            <AppText weight={selected === code ? "bold" : "regular"}>
              {label}
            </AppText>
          </Pressable>
        ))}
    </View>
  );

  return (
    <ScreenLayout activeTab="home">
      <View style={styles.toolbar}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          hitSlop={10}
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/")
          }
        >
          <AppIcon name="arrow-back" size={24} color={colors.heading} />
        </Pressable>
        <AppText
          size="lg"
          weight="bold"
          accessibilityRole="header"
          style={styles.flex}
        >
          {FAQ_PAGE_TITLE}
        </AppText>
      </View>
      <FaqList
        faqs={visible}
        listProps={{
          refreshing: isRefreshing,
          onRefresh: refresh,
          ListHeaderComponent: filters,
          ListEmptyComponent: renderEmpty(),
          contentContainerStyle: [
            styles.content,
            { paddingBottom: contentBottomPadding },
          ],
        }}
      />
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  flex: { flex: 1 },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg },
  filters: { gap: spacing.sm },
  field: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.brand[200],
    backgroundColor: colors.brand[50],
    borderRadius: radius.md,
    color: colors.ink,
  },
  option: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: colors.lavender },
  skeletons: {
    gap: spacing.md,
  },
  skeletonRow: {
    height: 52,
    borderRadius: radius.lg,
  },
});
