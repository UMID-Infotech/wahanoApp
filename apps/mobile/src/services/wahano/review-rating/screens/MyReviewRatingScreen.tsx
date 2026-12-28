import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from "react-native";
import type { ReviewProfile } from "../../../../../../../packages/reviews/profile";
import { apiRequest } from "../../../../api/apiClient";
import { API_BASE_URL, WEB_BASE_URL } from "../../../../config/environment";
import AppIcon from "../../../../components/common/AppIcon";
import AppText from "../../../../components/common/AppText";
import ImageKitImage from "../../../../components/common/ImageKitImage";
import ScreenGradient from "../../../../components/layout/ScreenGradient";
import ScreenLayout from "../../../../components/layout/ScreenLayout";
import { useContentBottomPadding } from "../../../../hooks/useContentBottomPadding";
import { useSession } from "../../../../hooks/useSession";
import { colors } from "../../../../theme/colors";

const path = "/api/driver/review-profile";
const tabs = ["Customer Review", "Vehicle & Photos", "About Driver"] as const;
const icons = [
  "person-outline",
  "images-outline",
  "information-circle-outline",
] as const;

function publicUrl(code: string) {
  // The web server on the same development PC is port 5173. In production
  // EXPO_PUBLIC_WEB_BASE_URL is configured to the actual website origin.
  const web =
    WEB_BASE_URL === "http://localhost:5173" &&
    !API_BASE_URL.includes("localhost")
      ? API_BASE_URL.replace(/:5000$/, ":5173")
      : WEB_BASE_URL;
  return web + "/driver/" + encodeURIComponent(code);
}

export default function MyReviewRatingScreen() {
  const { status, user } = useSession();
  const router = useRouter();
  return (
    <ScreenLayout activeTab="menu">
      {status === "authenticated" && user ? (
        <Profile key={user.id} />
      ) : (
        <View style={styles.message}>
          <AppText>
            {status === "loading"
              ? "Checking session…"
              : "Log in to view your reviews."}
          </AppText>
          {status === "guest" && (
            <Pressable
              onPress={() => router.push("/login")}
              style={styles.action}
            >
              <AppText color={colors.paper} weight="bold">
                Login
              </AppText>
            </Pressable>
          )}
        </View>
      )}
    </ScreenLayout>
  );
}

function Profile() {
  const paddingBottom = useContentBottomPadding();
  const [data, setData] = useState<ReviewProfile | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setData(await apiRequest<ReviewProfile>(path));
    } catch {
      setData(null);
      setError("Could not load your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );
  async function more() {
    if (!data || busy || !data.hasMore) return;
    setBusy(true);
    setError("");
    try {
      const next = await apiRequest<ReviewProfile>(
        path + "?page=" + (data.page + 1),
      );
      setData((prev) =>
        prev
          ? {
              ...next,
              reviews: [
                ...prev.reviews,
                ...next.reviews.filter(
                  (r) => !prev.reviews.some((x) => x.id === r.id),
                ),
              ],
            }
          : next,
      );
    } catch {
      setError("Could not load more reviews. Try again.");
    } finally {
      setBusy(false);
    }
  }
  if (!data)
    return (
      <View style={styles.message}>
        <AppText>
          {busy ? "Loading your profile…" : error || "Loading…"}
        </AppText>
        {!!error && (
          <Pressable onPress={refresh} style={styles.action}>
            <AppText color={colors.paper}>Try again</AppText>
          </Pressable>
        )}
      </View>
    );
  const link = data.publicCode ? publicUrl(data.publicCode) : null;
  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom }]}
      refreshControl={
        <RefreshControl
          refreshing={busy && data.page === 1}
          onRefresh={refresh}
        />
      }
    >
      <ScreenGradient>
        <View style={{ paddingHorizontal: 16 }}>
          <View style={styles.profile}>
            <View style={styles.identity}>
              <View style={styles.avatar}>
                <ImageKitImage
                  uri={data.photo}
                  style={styles.avatarImage}
                  fallback={
                    <AppIcon
                      name="person"
                      size={48}
                      color={colors.brand[800]}
                    />
                  }
                />
                {data.verified && (
                  <View style={styles.check}>
                    <AppIcon
                      name="shield-checkmark"
                      size={26}
                      color={colors.brand[800]}
                    />
                  </View>
                )}
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.row}>
                  <AppText size="xl" weight="bold" style={{ flexShrink: 1 }}>
                    {data.name}
                  </AppText>
                  {data.verified && (
                    <AppIcon
                      name="checkmark-circle"
                      size={21}
                      color={colors.brand[800]}
                    />
                  )}
                </View>
                {data.age !== null && (
                  <AppText size="sm">Age: {data.age} years</AppText>
                )}
                {data.experienceYears !== null && (
                  <AppText size="sm">
                    Experience: {data.experienceYears} years
                  </AppText>
                )}
                {(data.city || data.state) && (
                  <View style={styles.row}>
                    <AppIcon
                      name="location"
                      size={15}
                      color={colors.brand[800]}
                    />
                    <AppText size="sm">
                      {[data.city, data.state].filter(Boolean).join(", ")}
                    </AppText>
                  </View>
                )}
              </View>
              <View style={styles.ratingBadge}>
                <AppText weight="bold">
                  {data.average?.toFixed(1) ?? "—"} ★
                </AppText>
                <AppText size="xs">{data.total} reviews</AppText>
              </View>
            </View>
            <View style={styles.stats}>
              <Stat
                icon="car-outline"
                value={String(data.completedTrips)}
                label="Trips completed"
              />
              <Stat
                icon="people-outline"
                value={
                  data.experienceYears === null
                    ? "—"
                    : data.experienceYears + " years"
                }
                label="Experience"
              />
              <Stat
                icon="shield-checkmark-outline"
                value={data.verified ? "Verified" : "Not verified"}
                label="Driver status"
              />
            </View>
            <View style={styles.linkBox}>
              <AppText weight="bold">Public profile link</AppText>
              {link ? (
                <>
                  <AppText selectable size="sm" color={colors.brand[800]}>
                    {link}
                  </AppText>
                  <AppText size="xs">
                    Anyone with this link can see your public profile and
                    contact your registered number.
                  </AppText>
                  <View style={styles.row}>
                    <Pressable
                      style={styles.action}
                      onPress={() =>
                        void Share.share({ message: link }).catch(() =>
                          Alert.alert("Unable to share link"),
                        )
                      }
                    >
                      <AppText color={colors.paper} weight="bold">
                        Share link
                      </AppText>
                    </Pressable>
                    <Pressable
                      style={styles.secondary}
                      onPress={() =>
                        void Linking.openURL(link).catch(() =>
                          Alert.alert("Unable to open link"),
                        )
                      }
                    >
                      <AppText color={colors.heading} weight="bold">
                        Open link
                      </AppText>
                    </Pressable>
                  </View>
                </>
              ) : (
                <AppText size="sm">
                  Your permanent public link becomes available after a Review &
                  Rating subscription or ride allocation.
                </AppText>
              )}
            </View>
            <View style={styles.rating}>
              <View style={styles.score}>
                <AppText size="xxl" weight="bold">
                  {data.average?.toFixed(1) ?? "—"}{" "}
                  <AppText color="#B28A28" size="xxl">
                    ★
                  </AppText>
                </AppText>
                <AppText weight="bold" size="sm">
                  Overall rating
                </AppText>
              </View>
              <View style={{ flex: 1, gap: 5 }}>
                {data.distribution.map((row) => (
                  <View key={row.stars} style={styles.row}>
                    <AppText size="xs">{row.stars}</AppText>
                    <View style={styles.track}>
                      <View
                        style={[
                          styles.bar,
                          {
                            width:
                              (data.total
                                ? (row.count / data.total) * 100
                                : 0) + "%",
                          } as { width: `${number}%` },
                        ]}
                      />
                    </View>
                    <AppText size="xs" weight="bold" style={{ minWidth: 30 }}>
                      {row.count}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScreenGradient>
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <View style={styles.tabs}>
          {tabs.map((item, i) => (
            <Pressable
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: item === tab }}
              onPress={() => setTab(item)}
              style={[styles.tab, item === tab && styles.selected]}
            >
              <AppIcon name={icons[i]} size={18} color={colors.brand[800]} />
              <AppText size="xs" weight="bold" style={{ textAlign: "center" }}>
                {item}
              </AppText>
            </Pressable>
          ))}
        </View>
        {tab === tabs[0] ? (
          <>
            {data.reviews.length === 0 && (
              <AppText style={styles.message}>No visible reviews yet.</AppText>
            )}
            {data.reviews.map((review) => (
              <View key={review.id} style={styles.review}>
                <View style={styles.reviewer}>
                  <AppIcon
                    name="person-outline"
                    size={26}
                    color={colors.heading}
                  />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <AppText weight="bold">{review.name}</AppText>
                  <AppText color="#B28A28" size="sm">
                    {"★".repeat(review.stars)}
                    {"☆".repeat(5 - review.stars)} {review.stars}
                  </AppText>
                  {!!review.comment && (
                    <AppText size="sm">{review.comment}</AppText>
                  )}
                </View>
              </View>
            ))}
            {!!error && <AppText>{error}</AppText>}
            {data.hasMore && (
              <Pressable
                disabled={busy}
                style={styles.secondary}
                onPress={more}
              >
                <AppText weight="bold">
                  {busy ? "Loading…" : "Load more reviews"}
                </AppText>
              </Pressable>
            )}
          </>
        ) : tab === tabs[1] ? (
          <View style={styles.profile}>
            {(data.vehicles ?? (data.vehicle ? [data.vehicle] : [])).length ? (
              (data.vehicles ?? (data.vehicle ? [data.vehicle] : [])).map(
                (vehicle, i) => (
                  <View key={vehicle.id ?? i} style={{ gap: 8 }}>
                    <AppText weight="bold">
                      {vehicle.make} {vehicle.model} · {vehicle.category}
                    </AppText>
                    {!!vehicle.registration && (
                      <AppText size="sm">{vehicle.registration}</AppText>
                    )}
                    <AppText size="sm">
                      {[
                        vehicle.colour,
                        vehicle.seats ? vehicle.seats + " seats" : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </AppText>
                    <View style={styles.photos}>
                      {vehicle.photos.map((photo, j) => (
                        <ImageKitImage
                          key={j}
                          uri={photo}
                          style={styles.photo}
                          fallback={<AppText>Photo unavailable</AppText>}
                        />
                      ))}
                    </View>
                    {!vehicle.photos.length && (
                      <AppText>No public vehicle photos available.</AppText>
                    )}
                    {!!vehicle.video && (
                      <Pressable
                        style={styles.secondary}
                        onPress={() =>
                          void Linking.openURL(vehicle.video!).catch(() =>
                            Alert.alert("Unable to play video"),
                          )
                        }
                      >
                        <AppText weight="bold">Play vehicle video</AppText>
                      </Pressable>
                    )}
                  </View>
                ),
              )
            ) : (
              <AppText>No vehicle details available.</AppText>
            )}
          </View>
        ) : (
          <View style={styles.profile}>
            <AppText weight="bold">About driver</AppText>
            <AppText>{data.about || "No description available."}</AppText>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
function Stat({
  icon,
  value,
  label,
}: {
  icon: "car-outline" | "people-outline" | "shield-checkmark-outline";
  value: string;
  label: string;
}) {
  return (
    <View style={styles.stat}>
      <AppIcon name={icon} size={23} color={colors.brand[800]} />
      <AppText size="sm" weight="bold" style={{ textAlign: "center" }}>
        {value}
      </AppText>
      <AppText size="xs" style={{ textAlign: "center" }}>
        {label}
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  content: { gap: 12, backgroundColor: colors.paper },
  message: { padding: 24, gap: 14, alignItems: "center" },
  profile: {
    backgroundColor: colors.paper,
    borderRadius: 24,
    padding: 16,
    gap: 16,
  },
  identity: { flexDirection: "row", alignItems: "center", gap: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 7 },
  avatar: {
    height: 86,
    width: 86,
    borderRadius: 43,
    backgroundColor: colors.lavender,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: { width: 86, height: 86, borderRadius: 43 },
  check: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colors.paper,
    borderRadius: 18,
  },
  ratingBadge: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    padding: 8,
    alignItems: "center",
  },
  stats: {
    flexDirection: "row",
    backgroundColor: colors.lavender,
    borderRadius: 14,
    padding: 8,
  },
  stat: { flex: 1, alignItems: "center", gap: 4, padding: 4 },
  linkBox: { gap: 9 },
  action: {
    backgroundColor: colors.action,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    borderColor: colors.heading,
    borderWidth: 1,
    padding: 11,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: colors.paper,
  },
  rating: { flexDirection: "row", alignItems: "center", gap: 15 },
  score: { alignItems: "center", flexBasis: 100, gap: 4 },
  track: {
    flex: 1,
    height: 10,
    backgroundColor: "#E2E4E9",
    borderRadius: 7,
    overflow: "hidden",
  },
  bar: { height: 10, backgroundColor: colors.brand[800], borderRadius: 7 },
  tabs: {
    flexDirection: "row",
    backgroundColor: colors.paper,
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 10,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  selected: { borderBottomColor: colors.brand[800] },
  review: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: colors.paper,
    borderRadius: 15,
    padding: 12,
  },
  reviewer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.lavender,
    alignItems: "center",
    justifyContent: "center",
  },
  photos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photo: { width: "48%", aspectRatio: 1.4, borderRadius: 10 },
});
