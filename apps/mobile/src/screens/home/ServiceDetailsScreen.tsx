import { useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import AppText from "../../components/common/AppText";
import AppIcon from "../../components/common/AppIcon";
import ImageKitImage from "../../components/common/ImageKitImage";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Skeleton from "../../components/common/Skeleton";
import ScreenGradient from "../../components/layout/ScreenGradient";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { ServiceFaqPreview } from "../../components/services/FaqPreview";
import PlanFeatures from "../../components/services/PlanFeatures";
import ServiceSummaryCard from "../../components/services/ServiceSummaryCard";
import TutorialPlayer from "../../components/services/TutorialPlayer";
import { youtubeId } from "../../api/tutorials";
import { DEFAULT_CONTENT_LOCALE } from "../../constants/homeConstants";
import {
  SERVICE_ERROR_MESSAGE,
  SERVICE_LOADING_LABEL,
  SERVICE_UNAVAILABLE_MESSAGE,
  SERVICE_UNAVAILABLE_TITLE,
} from "../../constants/serviceDetailsConstants";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useServiceDetails } from "../../hooks/useServiceDetails";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { pickLocalized, type LocalizedText } from "../../utils/localizedText";
import { planCards, type ServicePage } from "../../utils/planDetails";

const text = (value?: LocalizedText) =>
  pickLocalized(value, DEFAULT_CONTENT_LOCALE);

function Details({ service }: { service: ServicePage }) {
  const [selected, select] = useState("");
  const [open, setOpen] = useState(false);
  const [expanded, expand] = useState(false);
  const [playing, play] = useState(false);
  const plan =
    service.plans.find((p) => p.slug === selected) ?? service.plans[0];
  const { banner, features, benefits } = planCards(plan, text);
  const summary = text(plan?.summary);
  const description = text(plan?.longDescription);
  const title = text(plan?.name) || service.name;
  const tagline = text(plan?.tagline);
  const copy = [
    ...new Set(
      [summary, service.description?.trim(), description].filter(Boolean),
    ),
  ].join("\n\n");
  const canExpand = copy.length > 180 || copy.includes("\n\n");
  const video = plan?.media?.mobileVideo;
  const thumbnail = plan?.media?.mobileThumbnail;
  return (
    <>
      <ScreenGradient>
        {service.plans.length > 1 && (
          <View style={styles.menu}>
            <Pressable
              style={styles.option}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpen(!open)}
            >
              <AppText weight="semibold" style={{ flex: 1 }}>
                Plan · {text(plan?.name)}
              </AppText>
              <AppIcon
                name={open ? "chevron-up" : "chevron-down"}
                color={colors.heading}
                size={18}
              />
            </Pressable>
            {open &&
              service.plans.map((item) => (
                <Pressable
                  key={item.slug}
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.slug === plan?.slug }}
                  style={styles.option}
                  onPress={() => {
                    select(item.slug);
                    setOpen(false);
                    expand(false);
                    play(false);
                  }}
                >
                  <AppText
                    weight={item.slug === plan?.slug ? "bold" : "regular"}
                  >
                    {text(item.name)}
                  </AppText>
                </Pressable>
              ))}
          </View>
        )}
        <ServiceSummaryCard
          service={service}
          plan={plan}
          title={title}
          banner={banner}
        />
      </ScreenGradient>
      <View style={styles.copy}>
        {service.name !== title && (
          <AppText size="sm" color={colors.copy[700]}>
            {service.name}
          </AppText>
        )}
        <AppText
          weight="bold"
          size="xl"
          accessibilityRole="header"
          color={colors.heading}
        >
          {title}
        </AppText>
        {!!tagline && <AppText weight="semibold">{tagline}</AppText>}
        {!!copy && (
          <AppText
            color={colors.copy[700]}
            numberOfLines={canExpand && !expanded ? 4 : undefined}
          >
            {canExpand && !expanded ? copy.split("\n\n")[0] : copy}
          </AppText>
        )}
        {canExpand && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            hitSlop={8}
            onPress={() => expand(!expanded)}
          >
            <AppText color={colors.brand[800]} weight="bold">
              {expanded ? "Read Less" : "Read More"}
            </AppText>
          </Pressable>
        )}
      </View>
      {features.length > 0 && (
        <PlanFeatures title="Plan Features" features={features} />
      )}
      {benefits.length > 0 && (
        <PlanFeatures title="Benefits" features={benefits} />
      )}
      {!!video && !!thumbnail && !!youtubeId(video) && (
        <View style={styles.block}>
          <AppText size="lg" weight="bold">
            Video tutorial
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Play tutorial"
            style={styles.video}
            onPress={() => play(true)}
          >
            <ImageKitImage
              uri={thumbnail}
              style={StyleSheet.absoluteFill}
              fallback={null}
            />
            <AppIcon name="play-circle" size={48} color={colors.paper} />
          </Pressable>
          {playing && (
            <TutorialPlayer videoUrl={video} onClose={() => play(false)} />
          )}
        </View>
      )}
      <ServiceFaqPreview slug={service.slug} />
    </>
  );
}

export default function ServiceDetailsScreen({ slug }: { slug: string }) {
  return <Page key={slug} slug={slug} />;
}
function Page({ slug }: { slug: string }) {
  const router = useRouter();
  const paddingBottom = useSafeAreaInsets().bottom + spacing.lg;
  const state = useServiceDetails(slug);
  const service = state.data[0];
  return (
    <ScreenLayout activeTab={null}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={() => router.canGoBack() ? router.back() : router.replace("/services")}
        style={styles.back}
      >
        <AppIcon name="chevron-back" size={22} color={colors.heading} />
        <AppText weight="semibold" color={colors.heading}>Back</AppText>
      </Pressable>
      <ScrollView
        contentContainerStyle={{ paddingBottom }}
        refreshControl={
          <RefreshControl
            refreshing={state.isRefreshing}
            onRefresh={state.refresh}
          />
        }
      >
        {state.isStale && (
          <AppText style={styles.copy}>
            Could not refresh. Pull down to retry.
          </AppText>
        )}
        {state.status === "loading" ? (
          <View
            accessible
            accessibilityLabel={SERVICE_LOADING_LABEL}
            style={styles.block}
          >
            <Skeleton style={styles.skeleton} />
          </View>
        ) : state.status === "error" ? (
          <ErrorState message={SERVICE_ERROR_MESSAGE} onRetry={state.retry} />
        ) : service ? (
          <Details service={service} />
        ) : (
          <EmptyState
            title={SERVICE_UNAVAILABLE_TITLE}
            message={SERVICE_UNAVAILABLE_MESSAGE}
          />
        )}
      </ScrollView>
    </ScreenLayout>
  );
}
const styles = StyleSheet.create({
  back: {
    flexDirection: "row", alignItems: "center", alignSelf: "flex-start",
    minHeight: 48, paddingHorizontal: spacing.lg, gap: spacing.sm,
  },
  menu: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.paper,
  },
  option: {
    padding: spacing.md,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
  },
  copy: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  block: {
    marginTop: spacing.xl,
    marginHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  video: {
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.heading,
    alignItems: "center",
    justifyContent: "center",
  },
  skeleton: { height: 280, borderRadius: radius.lg },
});
