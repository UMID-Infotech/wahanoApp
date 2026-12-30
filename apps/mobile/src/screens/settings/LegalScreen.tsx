import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  EMPTY_TERMS,
  fetchGlobalTerms,
  applicableTerms,
  legalLocale,
  legalLocales,
  type LegalLocale,
} from "../../api/legal";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";

import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useRemoteData } from "../../hooks/useRemoteData";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

export default function LegalScreen() {
  const router = useRouter();
  const { locale: initialLocale, service } = useLocalSearchParams<{
    locale?: string;
    service?: string;
  }>();
  const [locale, setLocale] = useState<LegalLocale>(legalLocale(initialLocale));
  const paddingBottom = useContentBottomPadding();
  const { data, status, isRefreshing, isStale, refresh } =
    useRemoteData(fetchGlobalTerms);
  const current = applicableTerms(data, locale, service);
  const policy = current?.policy;
  const unavailable = status === "error" || isStale;
  const back = () => {
    if (router.canGoBack()) router.back();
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
        {status === "loading" ? (
          <ActivityIndicator accessibilityLabel="Loading terms" />
        ) : unavailable ? (
          <View style={styles.field}>
            <AppText>Unable to refresh published terms.</AppText>
            <Button label="Retry" onPress={refresh} />
          </View>
        ) : current && (!service || policy) ? (
          <View style={styles.field}>
            <AppText weight="bold">
              {policy?.name ?? "All services"} · Version {current.version}
            </AppText>
            {(locale !== current.locale ||
              (policy && !policy[current.locale])) && (
              <AppText>Translation unavailable. Showing English.</AppText>
            )}
            <AppText selectable>
              {policy ? policy[current.locale] || policy.en : current.text}
            </AppText>
            {!service &&
              data[0]?.serviceTerms
                ?.filter((p) => p.active && p.en.trim())
                .map((p) => (
                  <Pressable
                    key={p.serviceId}
                    accessibilityRole="link"
                    onPress={() =>
                      router.push({
                        pathname: "/terms",
                        params: { service: p.serviceId, locale },
                      })
                    }
                  >
                    <AppText color={colors.link}>
                      {p.name} · Service Terms &amp; Conditions
                    </AppText>
                  </Pressable>
                ))}
          </View>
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
