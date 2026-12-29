import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { WebView } from "react-native-webview";
import {
  endRide,
  fetchRideQr,
  fetchRides,
  startRide,
  type FeedbackQr,
  type RideRecord,
} from "../../api/ridesApi";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { useAccountData } from "../../hooks/useAccountData";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useSession } from "../../hooks/useSession";
import { captureCurrentLocation } from "../../location/foreground";
import { colors } from "../../theme/colors";
import { isLocalProfileUrl } from "../../utils/publicProfileLink";

const timestamp = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
export const durationLabel = (seconds: number) => {
  const n = Math.max(0, Math.floor(seconds));
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
};
const locationMessages = {
  disabled: "Turn on your phone's location service and try again.",
  blocked: "Allow location access while using Wahano in your phone settings.",
  denied: "Location permission is required to capture the pickup or drop.",
  unavailable:
    "A fresh GPS fix is unavailable. Move to an open area and retry.",
  timeout: "GPS took too long. Please try again.",
  inactive: "Return to Wahano and try again.",
};

function RoutePoint({
  address,
  drop = false,
}: {
  address: string;
  drop?: boolean;
}) {
  return (
    <View style={styles.point}>
      <View style={[styles.pin, drop && styles.dropPin]}>
        <AppIcon
          name={drop ? "flag" : "location"}
          size={18}
          color={drop ? colors.paper : colors.action}
        />
      </View>
      <View style={styles.flex}>
        <AppText size="xs" color={colors.copy[700]}>
          {drop ? "Drop location" : "Pickup location"}
        </AppText>
        <AppText weight="semibold" size="sm">
          {address}
        </AppText>
      </View>
    </View>
  );
}
function Status({ ride }: { ride: RideRecord }) {
  const label =
    ride.status === "ongoing"
      ? "In progress"
      : !ride.submitted
        ? "Review awaited"
        : ride.reviewVisible
          ? "Review published"
          : ride.reviewStatus === "rejected"
            ? "Review not approved"
            : ride.reviewStatus === "verified" &&
                ride.reviewVisibleAt &&
                +new Date(ride.reviewVisibleAt) > Date.now()
              ? "Publication scheduled"
              : "Review received";
  return (
    <View style={[styles.status, ride.reviewVisible && styles.goodStatus]}>
      <AppText size="xs" weight="semibold" color={colors.heading}>
        {label}
      </AppText>
    </View>
  );
}
function HistoryCard({
  ride,
  busy,
  showQr,
}: {
  ride: RideRecord;
  busy: boolean;
  showQr: (id: string) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.flex}>
          <AppText weight="bold" color={colors.heading}>
            {timestamp(ride.startedAt)}
          </AppText>
          <AppText size="xs" color={colors.copy[700]}>
            Ride ID · {ride.rideId}
          </AppText>
        </View>
        <Status ride={ride} />
      </View>
      <RoutePoint address={ride.start.address} />
      {ride.end && <RoutePoint address={ride.end.address} drop />}
      {ride.endedAt && (
        <AppText size="sm">
          Ended {timestamp(ride.endedAt)} ·{" "}
          {durationLabel(ride.durationSeconds ?? 0)}
        </AppText>
      )}
      {ride.ratings && ride.reviewVisible && (
        <View style={styles.rating}>
          <AppIcon name="star" size={20} color={colors.accent.yellow} />
          <View style={styles.flex}>
            <AppText weight="bold">{ride.ratings.overall} / 5</AppText>
            {ride.comment ? <AppText size="sm">{ride.comment}</AppText> : null}
          </View>
        </View>
      )}
      {ride.status === "completed" && !ride.submitted && (
        <Button
          label="Show feedback QR"
          variant="dark"
          fullWidth
          disabled={busy}
          onPress={() => showQr(ride.rideId)}
        />
      )}
    </View>
  );
}
function QrCard({
  qr,
  close,
  submitted,
  checking,
  refresh,
}: {
  qr: FeedbackQr;
  close: () => void;
  submitted: boolean;
  checking: boolean;
  refresh: () => void;
}) {
  const { width } = useWindowDimensions();
  const size = Math.max(180, Math.min(280, width - 80));
  const html =
    '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><style>body{margin:0;background:#fff;display:flex;align-items:center;justify-content:center;height:100vh}svg{width:100%;height:100%;display:block}</style></head><body>' +
    qr.qrSvg +
    "</body></html>";
  return (
    <View style={[styles.card, styles.qrCard]}>
      <View style={styles.row}>
        <AppText weight="bold" size="lg" color={colors.heading}>
          {submitted ? "Feedback received" : "Ride completed"}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close feedback QR"
          onPress={close}
        >
          <AppIcon
            name="close-circle-outline"
            size={28}
            color={colors.heading}
          />
        </Pressable>
      </View>
      {submitted ? (
        <View style={styles.received}>
          <AppIcon
            name="checkmark-circle"
            size={48}
            color={colors.accent.green}
          />
          <AppText weight="bold" color={colors.heading}>
            Your passenger has submitted feedback.
          </AppText>
        </View>
      ) : (
        <>
          <AppText
            weight="semibold"
            color={colors.heading}
            style={styles.center}
          >
            Scan to Review & Rate
          </AppText>
          <View
            style={[styles.qrFrame, { width: size, height: size }]}
            accessible
            accessibilityLabel="Unique QR code for this completed ride"
          >
            <WebView
              source={{ html }}
              originWhitelist={["*"]}
              javaScriptEnabled={false}
              domStorageEnabled={false}
              scrollEnabled={false}
              bounces={false}
              onShouldStartLoadWithRequest={(request) =>
                request.url === "about:blank" ||
                request.url.startsWith("data:text/html")
              }
              style={{ backgroundColor: "#FFFFFF" }}
            />
          </View>
          <AppText size="xs" color={colors.copy[700]} style={styles.center}>
            Ride ID · {qr.rideId}
          </AppText>
          <AppText style={styles.center} size="sm">
            Ask your passenger to scan this code and rate this ride.
          </AppText>
          {isLocalProfileUrl(qr.feedbackUrl) && (
            <AppText size="xs" color={colors.copy[700]} style={styles.center}>
              Local testing: passenger must be on the same network, with the
              website running.
            </AppText>
          )}
          <Button
            label={checking ? "Checking…" : "Check feedback status"}
            onPress={refresh}
            disabled={checking}
            variant="dark"
            fullWidth
          />
        </>
      )}
    </View>
  );
}
function SignedInRides() {
  const [page, setPage] = useState(1);
  const load = useCallback(() => fetchRides(page), [page]);
  const state = useAccountData(load);
  const data = state.data;
  const [busy, setBusy] = useState<"start" | "end" | "qr" | null>(null);
  const lock = useRef(false);
  const active = useRef(false);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState(false);
  const [qr, setQr] = useState<FeedbackQr>();
  const [now, setNow] = useState(Date.now());
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const padding = useContentBottomPadding();
  useFocusEffect(
    useCallback(() => {
      active.current = true;
      return () => {
        active.current = false;
      };
    }, []),
  );
  const current = data?.current;
  useEffect(() => {
    if (!current) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [current?.rideId]);
  const qrRide = data?.rides.find((r) => r.rideId === qr?.rideId);
  // Refresh at publication time if this page is open, without polling all history.
  const nextVisibility =
    data?.rides.reduce((next, ride) => {
      const time = ride.reviewVisibleAt ? +new Date(ride.reviewVisibleAt) : 0;
      return !ride.reviewVisible &&
        ride.reviewStatus === "verified" &&
        time > Date.now()
        ? Math.min(next, time)
        : next;
    }, Infinity) ?? Infinity;
  useFocusEffect(
    useCallback(() => {
      if (!Number.isFinite(nextVisibility) || busy) return;
      const timer = setTimeout(
        () => {
          if (active.current && !lock.current) void state.refresh();
        },
        Math.min(2147483647, Math.max(0, nextVisibility - Date.now() + 250)),
      );
      return () => clearTimeout(timer);
    }, [nextVisibility, busy, state.refresh]),
  );
  useFocusEffect(
    useCallback(() => {
      if (!qr || qrRide?.submitted || busy) return;
      const timer = setInterval(() => {
        if (active.current && !lock.current) void state.refresh();
      }, 5000);
      return () => clearInterval(timer);
    }, [qr?.rideId, qrRide?.submitted, busy, state.refresh]),
  );
  async function perform(action: "start" | "end" | "qr", rideId?: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(action);
    setError("");
    setSettings(false);
    try {
      if (action === "qr" && rideId) {
        const result = await fetchRideQr(rideId);
        if (active.current) {
          setQr(result);
          scroll.current?.scrollTo({ y: 0, animated: true });
        }
      } else {
        setQr(undefined);
        const location = await captureCurrentLocation(() => active.current);
        if (!active.current) return;
        if (location.status !== "ok") {
          setSettings(
            location.status === "blocked" || location.status === "disabled",
          );
          throw new Error(locationMessages[location.status]);
        }
        const point = {
          lat: location.lat,
          lng: location.lng,
          address: location.place
            ? location.address
            : location.lat.toFixed(5) + ", " + location.lng.toFixed(5),
        };
        if (action === "start") {
          await startRide(point);
        } else if (rideId) {
          const result = await endRide(rideId, point);
          if (!result.submitted && active.current) {
            const feedback = await fetchRideQr(rideId);
            if (active.current) {
              setQr(feedback);
              scroll.current?.scrollTo({ y: 0, animated: true });
            }
          }
        }
      }
    } catch (e) {
      if (active.current)
        setError(
          e instanceof Error
            ? e.message
            : "Unable to update ride. Refresh and try again.",
        );
    } finally {
      if (active.current) {
        if (page !== 1 && action !== "qr") setPage(1);
        else await state.refresh();
        setBusy(null);
      } else {
        setBusy(null);
      }
      lock.current = false;
    }
  }
  const ready = !!data && !state.error && !state.loading && data.page === page;
  const pending = !!busy;
  return (
    <ScrollView
      ref={scroll}
      contentContainerStyle={[styles.content, { paddingBottom: padding }]}
      refreshControl={
        <RefreshControl
          refreshing={state.loading && !!data && !qr}
          onRefresh={() => void state.refresh()}
        />
      }
    >
      <AppText size="xl" weight="bold" color={colors.heading}>
        My Rides
      </AppText>
      {qr && (
        <QrCard
          qr={qr}
          close={() => setQr(undefined)}
          submitted={!!qrRide?.submitted}
          checking={state.loading}
          refresh={() => void state.refresh()}
        />
      )}
      <View style={styles.hero}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <AppText size="sm" color={colors.paper}>
              {current ? "Ride in progress" : "Ready for your next ride?"}
            </AppText>
            <AppText size="xl" weight="bold" color={colors.paper}>
              {current
                ? durationLabel((now - +new Date(current.startedAt)) / 1000)
                : "Start your ride"}
            </AppText>
          </View>
          <View style={styles.heroIcon}>
            <AppIcon
              name={current ? "time-outline" : "car-outline"}
              color={colors.accent.yellow}
              size={34}
            />
          </View>
        </View>
        {current ? (
          <View style={styles.heroDetails}>
            <AppText size="xs" color={colors.paper}>
              Pickup location
            </AppText>
            <AppText weight="semibold" color={colors.paper}>
              {current.start.address}
            </AppText>
            <AppText size="xs" color={colors.paper}>
              Started {timestamp(current.startedAt)}
            </AppText>
          </View>
        ) : data ? (
          <AppText size="sm" color={colors.paper}>
            {data.eligibility.subscribed
              ? "Active subscription"
              : "Trial review rides remaining: " +
                data.eligibility.remainingTrialRides}
          </AppText>
        ) : null}
        {!current && data?.eligibility.reason && (
          <AppText color={colors.paper} size="sm">
            {data.eligibility.reason}
          </AppText>
        )}
        <Button
          fullWidth
          disabled={
            pending || !ready || (!current && !data?.eligibility.canStart)
          }
          label={
            busy === "start" || busy === "end"
              ? "Updating ride…"
              : current
                ? "End Ride"
                : "Start Ride"
          }
          onPress={() =>
            void perform(current ? "end" : "start", current?.rideId)
          }
        />
      </View>
      {(error || state.error) && (
        <View style={styles.card}>
          <AppText accessibilityRole="alert" color={colors.danger}>
            {error || state.error}
          </AppText>
          <Button
            label="Refresh rides"
            variant="dark"
            onPress={() => {
              setError("");
              void state.refresh();
            }}
          />
          {settings && (
            <Button
              label="Open phone settings"
              variant="light"
              onPress={() =>
                void Linking.openSettings().catch(() =>
                  setError("Open your phone settings to allow access."),
                )
              }
            />
          )}
        </View>
      )}
      {!data && state.loading && <ActivityIndicator color={colors.heading} />}
      <View style={styles.row}>
        <AppText weight="bold" size="lg" color={colors.heading}>
          Ride history
        </AppText>
        {data && (
          <AppText size="sm" color={colors.copy[700]}>
            {data.count} rides
          </AppText>
        )}
      </View>
      {ready && !data.rides.length && (
        <View style={styles.card}>
          <AppText weight="bold" color={colors.heading}>
            No rides yet
          </AppText>
          <AppText size="sm">
            Your completed rides and passenger feedback will appear here.
          </AppText>
        </View>
      )}
      {data?.page === page &&
        data.rides
          .filter((r) => r.status !== "ongoing")
          .map((ride) => (
            <HistoryCard
              key={ride.rideId}
              ride={ride}
              busy={pending || state.loading}
              showQr={(id) => void perform("qr", id)}
            />
          ))}
      {data && data.count > 25 && (
        <View style={styles.row}>
          <Button
            label="Previous"
            disabled={pending || state.loading || page <= 1}
            onPress={() => {
              setQr(undefined);
              setPage((p) => p - 1);
            }}
          />
          <AppText size="sm">
            Page {page} of {Math.ceil(data.count / 25)}
          </AppText>
          <Button
            label="Next"
            disabled={pending || state.loading || page * 25 >= data.count}
            onPress={() => {
              setQr(undefined);
              setPage((p) => p + 1);
            }}
          />
        </View>
      )}
    </ScrollView>
  );
}
export default function RidesScreen() {
  const { user, status } = useSession();
  const router = useRouter();
  const padding = useContentBottomPadding();
  return (
    <ScreenLayout activeTab="rides">
      {status === "authenticated" && user ? (
        <SignedInRides key={user.id} />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: padding }]}
        >
          <AppText size="xl" weight="bold" color={colors.heading}>
            My Rides
          </AppText>
          {status === "loading" ? (
            <ActivityIndicator color={colors.heading} />
          ) : (
            <View style={styles.card}>
              <AppText weight="bold">Login to manage your rides</AppText>
              <Button
                label="Login"
                variant="dark"
                fullWidth
                onPress={() => router.push("/login")}
              />
            </View>
          )}
        </ScrollView>
      )}
    </ScreenLayout>
  );
}
const styles = StyleSheet.create({
  content: { padding: 16, gap: 16, backgroundColor: "#F6F7FB", flexGrow: 1 },
  hero: {
    backgroundColor: colors.heading,
    padding: 20,
    borderRadius: 22,
    gap: 14,
  },
  heroIcon: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  heroDetails: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.25)",
    paddingTop: 12,
    gap: 6,
  },
  card: {
    padding: 16,
    gap: 14,
    backgroundColor: colors.paper,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.lavender,
  },
  qrCard: { borderColor: colors.heading },
  qrFrame: {
    backgroundColor: colors.paper,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: colors.lavender,
    borderRadius: 8,
    overflow: "hidden",
  },
  received: { alignItems: "center", gap: 10, paddingVertical: 15 },
  center: { textAlign: "center" },
  flex: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  point: { flexDirection: "row", alignItems: "center", gap: 12 },
  pin: { backgroundColor: colors.lavender, borderRadius: 16, padding: 9 },
  dropPin: { backgroundColor: colors.heading },
  status: {
    padding: 7,
    borderRadius: 10,
    backgroundColor: colors.lavender,
    maxWidth: "37%",
  },
  goodStatus: { backgroundColor: "#E2F5E5" },
  rating: {
    backgroundColor: colors.lavender,
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
});
