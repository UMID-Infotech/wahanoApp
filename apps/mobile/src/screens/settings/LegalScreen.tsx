import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import {
  EMPTY_TERMS,
  fetchLegalServices,
  legalLocale,
  legalLocales,
  type LegalLocale,
} from "../../api/legal";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";
import ServiceCatalogueCards from "../../components/services/ServiceCatalogueCards";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useRemoteData } from "../../hooks/useRemoteData";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

export default function LegalScreen() {
  const router = useRouter();
  const { service, locale: initialLocale } = useLocalSearchParams<{
    service?: string;
    locale?: string;
  }>();
  const [locale, setLocale] = useState<LegalLocale>(legalLocale(initialLocale));
  const [selected, select] = useState(service ?? "");
  const [detail, showDetail] = useState(service ?? "");
  const [open, setOpen] = useState(false);
  const { width } = useWindowDimensions();
  const paddingBottom = useContentBottomPadding();
  const { data, status, isRefreshing, isStale, refresh } =
    useRemoteData(fetchLegalServices);
  const options = [{ id: "", name: "All Services" }, ...data];
  const visible = data.filter((s) => !selected || s.id === selected);
  const current = data.find((s) => s.id === detail);
  const published = visible.filter((s) => !!s.terms[locale]);
  const unavailable = status === "error" || isStale;
  const back = () => {
    if (detail && !service) showDetail("");
    else if (router.canGoBack()) router.back();
    else router.replace("/menu");
  };

  return (
    <ScreenLayout activeTab={null}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom }]}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
        }
      >
        <View style={styles.line}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={back}
            hitSlop={10}
          >
            <AppIcon name="arrow-back" size={24} color={colors.heading} />
          </Pressable>
          <AppText size="xl" weight="bold" style={{ flex: 1 }}>
            Terms &amp; Conditions
          </AppText>
        </View>
        <View style={[styles.line, { flexWrap: "wrap" }]}>
          {legalLocales.map((l) => (
            <Pressable
              key={l.id}
              accessibilityRole="button"
              accessibilityState={{ selected: l.id === locale }}
              style={[styles.option, l.id === locale && styles.selected]}
              onPress={() => setLocale(l.id)}
            >
              <AppText weight={l.id === locale ? "bold" : "regular"}>
                {l.label}
              </AppText>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={[styles.field, styles.line]}
          onPress={() => setOpen(!open)}
        >
          <AppText weight="semibold" style={{ flex: 1 }}>
            {options.find((s) => s.id === selected)?.name ?? "Select a service"}
          </AppText>
          <AppIcon
            name={open ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.heading}
          />
        </Pressable>
        {open &&
          options.map((s) => (
            <Pressable
              key={s.id || "all"}
              accessibilityRole="button"
              accessibilityState={{ selected: s.id === selected }}
              onPress={() => {
                select(s.id);
                showDetail("");
                setOpen(false);
              }}
              style={[styles.option, s.id === selected && styles.selected]}
            >
              <AppText>{s.name}</AppText>
            </Pressable>
          ))}
        {status === "loading" ? (
          <ActivityIndicator accessibilityLabel="Loading terms" />
        ) : unavailable ? (
          <View style={styles.field}>
            <AppText>Unable to refresh published terms.</AppText>
            <Button label="Retry" onPress={refresh} />
          </View>
        ) : detail ? (
          <View style={styles.field}>
            {current && (
              <AppText weight="bold" size="lg">
                {current.name}
              </AppText>
            )}
            <AppText selectable>
              {current?.terms[locale] ?? EMPTY_TERMS}
            </AppText>
            <Button
              label="All Services"
              variant="light"
              onPress={() => {
                select("");
                showDetail("");
              }}
            />
          </View>
        ) : published.length ? (
          <ServiceCatalogueCards
            services={published}
            width={Math.max(1, width - 2 * spacing.lg)}
            mode="grid"
            onServicePress={(s) => showDetail(s.id)}
          />
        ) : (
          <View style={styles.field}>
            <AppText>{EMPTY_TERMS}</AppText>
            <Button label="Refresh" onPress={refresh} />
          </View>
        )}
      </ScrollView>
    </ScreenLayout>
  );
}
const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  line: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  field: {
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.brand[200],
    borderRadius: 12,
    backgroundColor: colors.paper,
  },
  option: {
    padding: spacing.md,
    minHeight: 44,
    borderRadius: 12,
    justifyContent: "center",
  },
  selected: { backgroundColor: colors.lavender },
});
