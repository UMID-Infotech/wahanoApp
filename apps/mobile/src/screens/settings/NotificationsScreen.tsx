import { useState, useCallback, useRef, useEffect } from "react";
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { apiRequest } from "../../api/apiClient";
import AppText from "../../components/common/AppText";
import AppIcon from "../../components/common/AppIcon";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { useSession } from "../../hooks/useSession";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { colors } from "../../theme/colors";
import {
  useInbox,
  inboxPath,
  changePush,
  deviceStatus,
} from "../../context/InboxContext";

type Notice = {
  id: string;
  event: string;
  createdAt: string;
  readAt: string | null;
  body: string;
  requestId?: string;
  complaintId?: string;
};
type Page = { rows: Notice[]; nextCursor: string | null; unreadCount: number };
const title = (e: string) =>
  e.startsWith("complaint")
    ? "Complaint update"
    : e.startsWith("payment_request")
      ? "Payment request"
      : e.startsWith("payment")
        ? "Payment update"
        : e.startsWith("wallet")
          ? "Wallet"
          : e === "review_published"
            ? "New review"
            : e === "trial_exhausted"
              ? "Trial rides"
              : e === "verification_update"
                ? "Driver verification"
                : "Service update";

export default function NotificationsScreen() {
  const { status, user } = useSession();
  const router = useRouter();
  return (
    <ScreenLayout activeTab="menu">
      {status === "authenticated" && user ? (
        <Inbox key={user.id} />
      ) : status === "loading" ? (
        <ActivityIndicator />
      ) : (
        <Button
          label="Log in to see notifications"
          onPress={() => router.push("/login")}
        />
      )}
    </ScreenLayout>
  );
}
function Inbox() {
  const router = useRouter();
  const { refresh, unread } = useInbox();
  const [rows, setRows] = useState<Notice[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [device, setDevice] =
    useState<Awaited<ReturnType<typeof deviceStatus>>>();
  const generation = useRef(0);
  const paddingBottom = useContentBottomPadding();
  const run = useCallback(
    async (action: (current: () => boolean) => Promise<void>) => {
      const id = ++generation.current;
      const current = () => id === generation.current;
      setBusy(true);
      setError("");
      try {
        await action(current);
      } catch (e) {
        if (current())
          setError(e instanceof Error ? e.message : "Please try again.");
      } finally {
        if (current()) setBusy(false);
      }
    },
    [],
  );
  const load = useCallback(
    (after?: string) =>
      run(async (current) => {
        const page = await apiRequest<Page>(
          inboxPath + (after ? "?cursor=" + encodeURIComponent(after) : ""),
        );
        if (!current()) return;
        setRows((old) => (after ? [...old, ...page.rows] : page.rows));
        setCursor(page.nextCursor);
        void refresh();
      }),
    [refresh, run],
  );
  useFocusEffect(
    useCallback(() => {
      void load();
      let live = true;
      void deviceStatus()
        .then((value) => {
          if (live) setDevice(value);
        })
        .catch(() => {});
      return () => {
        live = false;
        generation.current++;
      };
    }, [load]),
  );
  const previous = useRef(unread);
  useEffect(() => {
    if (unread > previous.current && !busy) void load();
    previous.current = unread;
  }, [unread, busy, load]);
  function mark(item?: Notice) {
    void run(async (current) => {
      if (!item?.readAt) {
        await apiRequest(
          inboxPath + (item ? "/" + item.id + "/read" : "/read-all"),
          { method: "POST", body: {} },
        );
        if (!current()) return;
        setRows((old) =>
          old.map((row) =>
            !row.readAt && (!item || item.id === row.id)
              ? { ...row, readAt: new Date().toISOString() }
              : row,
          ),
        );
        void refresh();
      }
      if (!item) return;
      if (item.complaintId) {
        const ticket = "CMP-" + item.complaintId;
        const result = await apiRequest<{ rows: { id: string }[] }>(
          "/api/driver/complaints",
        );
        if (!current()) return;
        if (!result.rows.some((row) => row.id === ticket))
          throw Error("Complaint no longer available.");
        router.push({ pathname: "/complaints", params: { ticket } });
      } else if (item.requestId) {
        const result = await apiRequest<{
          rows: {
            _id: string;
            status: string;
            amountPaise: number;
            purpose: string;
            instructions?: string;
          }[];
        }>("/api/driver/payment-requests");
        if (!current()) return;
        const request = result.rows.find((r) => r._id === item.requestId);
        if (!request) throw Error("Payment request no longer available.");
        Alert.alert(
          "Payment request",
          [
            request.purpose,
            "₹" +
              (request.amountPaise / 100).toFixed(2) +
              " · " +
              request.status,
            request.instructions,
          ]
            .filter(Boolean)
            .join("\n"),
          [
            { text: "Close" },
            {
              text: "Payment history",
              onPress: () => router.push("/payment-history"),
            },
          ],
        );
      } else if (item.event.startsWith("wallet")) router.push("/wallet");
      else if (item.event.startsWith("payment"))
        router.push("/payment-history");
      else if (item.event === "review_published")
        router.push("/my-review-rating");
      else if (item.event === "trial_exhausted") router.push("/rides");
      else if (item.event === "verification_update") router.push("/profile");
      else if (
        [
          "subscription_renewed",
          "expiry_reminder",
          "service_activated",
        ].includes(item.event)
      )
        router.push("/my-purchase");
      else Alert.alert("Notification", item.body);
    });
  }
  return (
    <FlatList
      data={rows}
      keyExtractor={(item) => item.id}
      refreshing={busy}
      onRefresh={() => void load()}
      contentContainerStyle={{ padding: 18, gap: 12, paddingBottom }}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={s.row}>
            <AppText
              size="xl"
              weight="bold"
              color={colors.heading}
              accessibilityRole="header"
            >
              Notifications
            </AppText>
            {unread > 0 ? (
              <View style={s.pill}>
                <AppText weight="bold" color={colors.heading}>
                  {unread} new
                </AppText>
              </View>
            ) : null}
          </View>
          {device && (device.enabled || device.registered) ? (
            <Button
              disabled={busy}
              variant="light"
              label={
                device.registered
                  ? "Turn off device alerts"
                  : "Enable device alerts"
              }
              onPress={() =>
                void run(async (current) => {
                  await changePush(!device.registered);
                  const next = await deviceStatus();
                  if (current()) setDevice(next);
                })
              }
            />
          ) : null}
          {unread > 0 || rows.some((r) => !r.readAt) ? (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => mark()}
              style={{ paddingVertical: 10 }}
            >
              <AppText color={colors.heading} weight="bold">
                Mark all as read
              </AppText>
            </Pressable>
          ) : null}
          {error ? (
            <View>
              <AppText color={colors.danger}>{error}</AppText>
              <Button label="Retry" onPress={() => void load()} />
            </View>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        !busy && !error ? (
          <View style={s.empty}>
            <AppIcon
              name="notifications-outline"
              size={40}
              color={colors.heading}
            />
            <AppText weight="bold">No notifications yet</AppText>
            <AppText>
              Updates about your account and services will appear here.
            </AppText>
          </View>
        ) : undefined
      }
      ListFooterComponent={
        cursor ? (
          <Button
            variant="light"
            label="Load older notifications"
            disabled={busy}
            onPress={() => void load(cursor)}
          />
        ) : undefined
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => mark(item)}
          style={[s.card, !item.readAt && s.fresh]}
        >
          <View style={s.row}>
            <AppText weight="bold" color={colors.heading}>
              {title(item.event)}
            </AppText>
            {!item.readAt ? (
              <AppText size="xs" weight="bold" color={colors.heading}>
                Unread
              </AppText>
            ) : null}
          </View>
          <AppText>{item.body}</AppText>
          <AppText size="xs" color={colors.copy[700]}>
            {new Date(item.createdAt).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            IST
          </AppText>
        </Pressable>
      )}
    />
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  pill: {
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.accent.yellow,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    gap: 9,
    borderWidth: 1,
    borderColor: colors.copy[400],
    backgroundColor: colors.paper,
  },
  fresh: {
    backgroundColor: colors.lavender,
    borderLeftWidth: 5,
    borderLeftColor: colors.accent.yellow,
  },
  empty: { alignItems: "center", padding: 25, gap: 14 },
});
