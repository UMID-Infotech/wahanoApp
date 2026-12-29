import { type ComponentRef, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { apiRequest } from "../../api/apiClient";
import AppText from "../../components/common/AppText";
import AppIcon from "../../components/common/AppIcon";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { useSession } from "../../hooks/useSession";
import { useAccountData } from "../../hooks/useAccountData";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { colors } from "../../theme/colors";

type Ticket = {
  id: string;
  service: string;
  comment: string;
  status: string;
  created: string;
  updated?: string;
  resolution?: string;
  history: { status: string; at: string }[];
};
type Inbox = {
  name: string;
  phone: string;
  services: { id: string; name: string; state: string }[];
  rows: Ticket[];
};
const path = "/api/driver/complaints";
const load = () => apiRequest<Inbox>(path);
const date = (value: string) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }) + " IST";
const resolved = (row: Ticket) => ["Resolved", "Closed"].includes(row.status);

function chalanService(options: Inbox["services"]) {
  const normalized = options.map((option) => ({
    option,
    key: option.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/^wahano/, ""),
  }));
  for (const key of [
    "chalanpay",
    "challanpay",
    "challancheckpay",
    "challancheckandpay",
  ]) {
    const matches = normalized.filter((s) => s.key === key);
    if (matches.length)
      return matches.length === 1 ? matches[0]?.option : undefined;
  }
  return undefined;
}

export default function ComplaintsScreen() {
  const { user, status } = useSession();
  const router = useRouter();
  const { intent } = useLocalSearchParams<{ intent?: string }>();
  return (
    <ScreenLayout activeTab="menu">
      {status === "authenticated" && user ? (
        <Account key={user.id} />
      ) : status === "loading" ? (
        <ActivityIndicator />
      ) : (
        <Button
          label="Log in to view complaints"
          onPress={() =>
            router.push(
              intent === "chalan-pay"
                ? { pathname: "/login", params: { intent: "chalan-pay" } }
                : "/login",
            )
          }
        />
      )}
    </ScreenLayout>
  );
}

function Account() {
  const { data, loading, refresh, error } = useAccountData(load);
  const paddingBottom = useContentBottomPadding();
  const { ticket, intent } = useLocalSearchParams<{
    ticket?: string;
    intent?: string;
  }>();
  const fromChalan = intent === "chalan-pay" && !ticket;
  const [form, setForm] = useState(fromChalan);
  const [service, setService] = useState("");
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);
  const [problem, setProblem] = useState("");
  const [receipt, setReceipt] = useState("");
  const [filter, setFilter] = useState("All");
  const [expanded, setExpanded] = useState(ticket ?? "");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // Resolve the catalogue ID only after the authenticated service list arrives.
  const selected = service
    ? data?.services.find((s) => s.id === service)
    : fromChalan
      ? chalanService(data?.services ?? [])
      : undefined;
  const rows =
    data?.rows.filter(
      (row) => filter === "All" || resolved(row) === (filter === "Resolved"),
    ) ?? [];
  if (ticket)
    rows.sort((a, b) => Number(b.id === ticket) - Number(a.id === ticket));
  function switchView(next: boolean) {
    setForm(next);
    setProblem("");
    setOpen(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  async function submit() {
    if (lock.current || !selected || !comment.trim()) return;
    lock.current = true;
    setSaving(true);
    setProblem("");
    try {
      const { id } = await apiRequest<{ id: string }>(path, {
        method: "POST",
        body: { service: selected.id, comment: comment.trim() },
      });
      setComment("");
      setService("");
      setReceipt(id);
      setFilter("All");
      setExpanded(id);
      switchView(false);
      await refresh();
    } catch (e) {
      setProblem(
        e instanceof Error
          ? e.message
          : "Unable to submit. Check your history before retrying.",
      );
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 18, gap: 16, paddingBottom }}
        refreshControl={
          <RefreshControl
            refreshing={!!data && loading}
            onRefresh={refresh}
            enabled={!saving}
          />
        }
      >
        <AppText
          accessibilityRole="header"
          size="xl"
          weight="bold"
          color={colors.heading}
        >
          {form ? "Raise a complaint" : "My complaints"}
        </AppText>
        {receipt && !form ? (
          <AppText
            selectable
            color={colors.link}
            accessibilityLiveRegion="polite"
          >
            Complaint submitted · {receipt}
          </AppText>
        ) : null}
        {error ? (
          <View style={s.card}>
            <AppText color={colors.danger}>{error}</AppText>
            <Button label="Retry" onPress={refresh} />
          </View>
        ) : null}
        {!data && loading ? <ActivityIndicator /> : null}
        {data &&
          (form ? (
            <View style={s.card}>
              <Identity data={data} />
              <AppText weight="bold">Service</AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                disabled={saving}
                onPress={() => setOpen(!open)}
                style={[s.field, s.line]}
              >
                <AppText style={{ flex: 1 }}>
                  {selected
                    ? selected.name + " · " + selected.state
                    : "Select a service"}
                </AppText>
                <AppIcon
                  name={open ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.heading}
                />
              </Pressable>
              {fromChalan && !selected && data.services.length > 0 ? (
                <AppText color={colors.danger}>
                  Chalan Pay could not be selected. Choose a service or pull
                  down to refresh.
                </AppText>
              ) : null}
              {!data.services.length ? (
                <AppText>No services available. Pull down to refresh.</AppText>
              ) : null}
              {open &&
                data.services.map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selected?.id === item.id }}
                    style={[
                      s.line,
                      s.option,
                      selected?.id === item.id && s.chosen,
                    ]}
                    onPress={() => {
                      setService(item.id);
                      setOpen(false);
                    }}
                  >
                    <AppText style={{ flex: 1 }} weight="semibold">
                      {item.name}
                    </AppText>
                    <AppText size="xs">{item.state}</AppText>
                  </Pressable>
                ))}
              <AppText weight="bold">Comment</AppText>
              <TextInput
                accessibilityLabel="Comment"
                placeholder="Describe the issue"
                placeholderTextColor={colors.copy[700]}
                multiline
                maxLength={2000}
                textAlignVertical="top"
                editable={!saving}
                style={[s.field, { minHeight: 130, color: colors.ink }]}
                value={comment}
                onChangeText={setComment}
              />
              <AppText size="xs">{comment.length} / 2000</AppText>
              {problem ? (
                <AppText color={colors.danger}>{problem}</AppText>
              ) : null}
              <Button
                label={saving ? "Submitting…" : "Submit complaint"}
                disabled={saving || !selected || !comment.trim()}
                onPress={submit}
              />
              <Button
                variant="light"
                label="View complaint history"
                disabled={saving}
                onPress={() => switchView(false)}
              />
            </View>
          ) : (
            <>
              <Button
                label="Raise a complaint"
                onPress={() => {
                  setReceipt("");
                  switchView(true);
                }}
              />
              <View style={[s.line, { flexWrap: "wrap" }]}>
                {["All", "Pending", "Resolved"].map((label) => (
                  <Pressable
                    key={label}
                    accessibilityRole="button"
                    accessibilityState={{ selected: filter === label }}
                    onPress={() => setFilter(label)}
                    style={[s.option, filter === label && s.chosen]}
                  >
                    <AppText color={colors.heading} weight="semibold">
                      {label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
              {!rows.length ? (
                <AppText>
                  {data.rows.length
                    ? "No complaints in this filter."
                    : "Your submitted complaints will appear here."}
                </AppText>
              ) : null}
              {rows.map((row) => (
                <View key={row.id} style={s.card}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: expanded === row.id }}
                    style={{ gap: 7 }}
                    onPress={() =>
                      setExpanded(expanded === row.id ? "" : row.id)
                    }
                  >
                    <View style={s.line}>
                      <AppText
                        weight="bold"
                        style={{ flex: 1 }}
                        color={colors.heading}
                      >
                        {row.service}
                      </AppText>
                      <AppIcon
                        name={
                          expanded === row.id ? "chevron-up" : "chevron-down"
                        }
                        size={18}
                        color={colors.heading}
                      />
                    </View>
                    <AppText
                      color={resolved(row) ? colors.link : colors.heading}
                      weight="semibold"
                    >
                      {row.status}
                    </AppText>
                    <AppText size="sm">{row.id}</AppText>
                    <AppText size="sm">Submitted · {date(row.created)}</AppText>
                  </Pressable>
                  {expanded === row.id && (
                    <>
                      <Identity data={data} />
                      <AppText weight="bold">Comment</AppText>
                      <AppText selectable>{row.comment}</AppText>
                      {row.updated ? (
                        <AppText size="sm">
                          Last updated · {date(row.updated)}
                        </AppText>
                      ) : null}
                      <AppText weight="bold">Status history</AppText>
                      {(row.history.length
                        ? row.history
                        : [
                            {
                              status: row.status,
                              at: row.updated ?? row.created,
                            },
                          ]
                      ).map((entry, i) => (
                        <View key={i} style={s.event}>
                          <AppText weight="semibold">{entry.status}</AppText>
                          <AppText size="sm">{date(entry.at)}</AppText>
                        </View>
                      ))}
                      {row.resolution ? (
                        <>
                          <AppText weight="bold">Resolution</AppText>
                          <AppText selectable>{row.resolution}</AppText>
                        </>
                      ) : null}
                    </>
                  )}
                </View>
              ))}
            </>
          ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
function Identity({ data }: { data: Inbox }) {
  return (
    <View style={s.identity}>
      <AppText color={colors.paper}>
        Name · {data.name || "Unavailable"}
      </AppText>
      <AppText color={colors.paper}>
        Mobile · {data.phone || "Unavailable"}
      </AppText>
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    gap: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.copy[400],
    padding: 16,
    backgroundColor: colors.paper,
  },
  identity: {
    padding: 14,
    gap: 6,
    backgroundColor: colors.heading,
    borderRadius: 12,
  },
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  field: {
    borderWidth: 1,
    borderColor: colors.copy[400],
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  option: { borderRadius: 12, padding: 12, backgroundColor: colors.lavender },
  chosen: { backgroundColor: colors.accent.yellow },
  event: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent.yellow,
    paddingLeft: 12,
    gap: 4,
  },
});
