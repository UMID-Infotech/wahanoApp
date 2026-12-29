import { useCallback, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import {
  loadProfile,
  savePersonal,
  saveVehicle,
  uploadProfileMedia,
  removeMedia,
  type DriverProfile,
  type DriverVehicle,
  type MediaProgress,
} from "../../api/profileApi";
import AppText from "../../components/common/AppText";
import PublicProfileLink from "../../components/profile/PublicProfileLink";
import AppIcon from "../../components/common/AppIcon";
import ImageKitImage from "../../components/common/ImageKitImage";
import ScreenLayout from "../../components/layout/ScreenLayout";
import ScreenGradient from "../../components/layout/ScreenGradient";
import WahanoCard from "../../components/common/WahanoCard";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
const labels = ["Front", "Rear", "Left", "Right", "Interior", "Additional"];
type Personal = {
  name: string;
  email: string;
  birthDate: string;
  experience: string;
  state: string;
  city: string;
  about: string;
};
type VehicleForm = {
  id?: string;
  registration: string;
  make: string;
  category: string;
  model: string;
  colour: string;
  seats: string;
  showRegistration: boolean;
  identityLocked: boolean;
};
const emptyVehicle = (): VehicleForm => ({
  registration: "",
  make: "",
  category: "",
  model: "",
  colour: "",
  seats: "",
  showRegistration: false,
  identityLocked: false,
});
const personal = (d: DriverProfile): Personal => ({
  name: d.name,
  email: d.email,
  birthDate: d.birthDate,
  experience: d.experienceYears == null ? "" : String(d.experienceYears),
  state: d.state,
  city: d.city,
  about: d.about,
});
const vehicleForm = (v: DriverVehicle): VehicleForm => ({
  ...v,
  seats: v.seats == null ? "" : String(v.seats),
});
function Field({
  label,
  value,
  onChange,
  locked = false,
  multiline = false,
  numeric = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  locked?: boolean;
  multiline?: boolean;
  numeric?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <AppText weight="semibold" size="sm">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        editable={!locked}
        multiline={multiline}
        keyboardType={numeric ? "numeric" : "default"}
        placeholder={placeholder}
        placeholderTextColor={colors.copy[700]}
        autoCapitalize={label === "Email" ? "none" : "sentences"}
        style={[
          styles.input,
          multiline && { minHeight: 92, textAlignVertical: "top" },
          locked && { backgroundColor: colors.lavender },
        ]}
      />
    </View>
  );
}
function Action({
  label,
  onPress,
  disabled = false,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.action,
        secondary && styles.secondary,
        disabled && { opacity: 0.45 },
      ]}
    >
      <AppText weight="bold" color={secondary ? colors.heading : colors.paper}>
        {label}
      </AppText>
    </Pressable>
  );
}
export default function ProfileScreen() {
  const { status, user } = useSession(),
    router = useRouter();
  return (
    <ScreenLayout activeTab="menu">
      {status === "authenticated" && user ? (
        <Editor key={user.id} />
      ) : (
        <View style={styles.message}>
          <AppText>
            {status === "loading"
              ? "Checking session…"
              : "Log in to manage your profile."}
          </AppText>
          {status === "guest" && (
            <Action label="Login" onPress={() => router.push("/login")} />
          )}
        </View>
      )}
    </ScreenLayout>
  );
}
function Editor() {
  const bottom = useContentBottomPadding();
  const [data, setData] = useState<DriverProfile | null>(null),
    [form, setForm] = useState<Personal | null>(null),
    [vehicle, setVehicle] = useState<VehicleForm | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [mediaStatus, setMediaStatus] = useState<
    Record<string, { text: string; kind: "busy" | "success" | "error" }>
  >({});
  const mediaLock = useRef(false);
  const mediaKey = (target: string | null, slot: string) =>
    (target ?? "avatar") + ":" + slot;
  function report(
    key: string,
    kind: "busy" | "success" | "error",
    text: string,
  ) {
    setMediaStatus((previous) => ({ ...previous, [key]: { kind, text } }));
  }
  function feedback(target: string | null, slot: string) {
    const status = mediaStatus[mediaKey(target, slot)];
    return status ? (
      <View style={styles.mediaFeedback}>
        {status.kind === "busy" && (
          <ActivityIndicator size="small" color={colors.heading} />
        )}
        <AppText
          size="xs"
          accessibilityRole={status.kind === "error" ? "alert" : "text"}
          color={
            status.kind === "error"
              ? colors.danger
              : status.kind === "success"
                ? colors.accent.green
                : colors.heading
          }
        >
          {status.text}
        </AppText>
      </View>
    ) : null;
  }
  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const value = await loadProfile();
      setData(value);
      setForm(personal(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load profile.");
    } finally {
      setBusy(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );
  async function run(
    fn: () => Promise<DriverProfile>,
    onSave?: (v: DriverProfile) => void,
  ) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await fn();
      setData(result);
      onSave?.(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save changes.");
    } finally {
      setBusy(false);
    }
  }
  async function pick(target: string | null, slot: string) {
    if (busy || mediaLock.current) return;
    const key = mediaKey(target, slot);
    if (!data?.mediaEnabled) {
      report(
        key,
        "error",
        "ImageKit uploads are not configured on the backend.",
      );
      return;
    }
    mediaLock.current = true;
    setBusy(true);
    setError("");
    setMediaStatus((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: [slot === "video" ? "videos" : "images"],
        allowsEditing: false,
        quality: 1,
        videoMaxDuration: 60,
      });
      if (result.canceled) return;
      if (!result.assets[0])
        throw new Error(
          "No media file was selected. Please choose a file again.",
        );
      const value = await uploadProfileMedia(
        target,
        slot,
        result.assets[0],
        (state: MediaProgress) => {
          const message =
            state.phase === "authorizing"
              ? "Preparing upload…"
              : state.phase === "verifying"
                ? "Verifying and saving…"
                : "Uploading…" +
                  (state.percent === undefined
                    ? ""
                    : " " + state.percent + "%");
          report(key, "busy", message);
        },
      );
      setData(value);
      report(key, "success", "Uploaded and saved.");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Unable to upload media.";
      report(key, "error", message);
      Alert.alert("Upload failed", message);
    } finally {
      mediaLock.current = false;
      setBusy(false);
    }
  }
  function remove(target: string | null, slot: string) {
    Alert.alert("Remove media?", "This will remove it from your profile.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () =>
          void run(
            () => removeMedia(target, slot),
            () => {
              setMediaStatus((previous) => {
                const next = { ...previous };
                delete next[mediaKey(target, slot)];
                return next;
              });
            },
          ),
      },
    ]);
  }
  if (!data || !form)
    return (
      <View style={styles.message}>
        {busy ? (
          <ActivityIndicator />
        ) : (
          <>
            <AppText>{error || "Loading profile…"}</AppText>
            <Action label="Try again" onPress={() => void refresh()} />
          </>
        )}
      </View>
    );
  const update = (key: keyof Personal, value: string) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  const updateVehicle = (key: keyof VehicleForm, value: string | boolean) =>
    setVehicle((prev) => (prev ? { ...prev, [key]: value } : prev));
  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: bottom }}
      keyboardShouldPersistTaps="handled"
    >
      <ScreenGradient>
        <View style={styles.section}>
          <WahanoCard
            backgroundColor={colors.paper}
            style={{ alignItems: "center", padding: 18 }}
          >
            <AppText size="xl" weight="bold">
              My Profile
            </AppText>
            <View style={styles.avatar}>
              <ImageKitImage
                uri={data.photo}
                style={styles.avatarImage}
                fallback={
                  <AppIcon
                    name="person-outline"
                    size={44}
                    color={colors.heading}
                  />
                }
              />
            </View>
            <View style={styles.row}>
              <Action
                label={data.photo ? "Replace photo" : "Upload photo"}
                disabled={busy || !data.mediaEnabled}
                onPress={() => void pick(null, "avatar")}
              />
              {data.photo && (
                <Action
                  secondary
                  label="Remove"
                  disabled={busy}
                  onPress={() => remove(null, "avatar")}
                />
              )}
            </View>
            {feedback(null, "avatar")}
            {!data.mediaEnabled && (
              <AppText size="xs">
                ImageKit uploads unavailable in this environment.
              </AppText>
            )}
            <AppText size="xs">
              Profile details and selected media can appear on your public
              review profile. Your registered phone is used for Call and
              WhatsApp.
            </AppText>
            <PublicProfileLink code={data.publicCode} />
          </WahanoCard>
        </View>
      </ScreenGradient>
      <View style={styles.section}>
        {error && (
          <AppText color={colors.danger} accessibilityRole="alert">
            {error}
          </AppText>
        )}
        {busy && <ActivityIndicator color={colors.action} />}
        <WahanoCard backgroundColor={colors.paper} style={styles.card}>
          <AppText size="lg" weight="bold">
            Personal details
          </AppText>
          <Field
            label="Full name"
            value={form.name}
            onChange={(v) => update("name", v)}
            locked={data.nameLocked}
          />
          {data.nameLocked && (
            <AppText size="xs">
              Verified identity name changes require admin review.
            </AppText>
          )}
          <Field
            label="Registered mobile number"
            value={data.phone}
            onChange={() => {}}
            locked
          />
          <Field
            label="Email"
            value={form.email}
            onChange={(v) => update("email", v)}
          />
          <Field
            label="Date of birth"
            value={form.birthDate}
            placeholder="YYYY-MM-DD"
            onChange={(v) => update("birthDate", v)}
          />
          <Field
            label="Driving experience (years)"
            value={form.experience}
            numeric
            onChange={(v) => update("experience", v)}
          />
          <Field
            label="State"
            value={form.state}
            onChange={(v) => update("state", v)}
          />
          <Field
            label="City"
            value={form.city}
            onChange={(v) => update("city", v)}
          />
          <Field
            label="About driver"
            value={form.about}
            multiline
            onChange={(v) => update("about", v)}
          />
          <Action
            label="Save personal details"
            disabled={busy}
            onPress={() =>
              void run(
                () =>
                  savePersonal({
                    ...form,
                    experienceYears:
                      form.experience.trim() === ""
                        ? null
                        : Number(form.experience),
                  }),
                (d) => {
                  setForm(personal(d));
                  Alert.alert("Saved", "Your profile was updated.");
                },
              )
            }
          />
        </WahanoCard>
        <AppText size="lg" weight="bold">
          Vehicles
        </AppText>
        {data.vehicles.map((v) => (
          <WahanoCard
            key={v.id}
            backgroundColor={colors.paper}
            style={styles.card}
          >
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <AppText weight="bold">
                  {v.make} {v.model}
                </AppText>
                <AppText size="sm">
                  {v.registration} · {v.category}
                </AppText>
              </View>
              <Action
                secondary
                label="Edit"
                disabled={busy}
                onPress={() => setVehicle(vehicleForm(v))}
              />
            </View>
            <AppText weight="semibold">Vehicle photos (6 slots)</AppText>
            <View style={styles.grid}>
              {labels.map((label, i) => (
                <View key={label} style={styles.mediaSlot}>
                  <AppText size="xs" weight="semibold">
                    {label}
                  </AppText>
                  {v.photos[i] ? (
                    <ImageKitImage
                      uri={v.photos[i]}
                      style={styles.photo}
                      fallback={<AppText>Photo unavailable</AppText>}
                    />
                  ) : (
                    <View style={styles.empty}>
                      <AppIcon
                        name="image-outline"
                        size={30}
                        color={colors.heading}
                      />
                    </View>
                  )}
                  <Action
                    secondary
                    label={v.photos[i] ? "Replace" : "Upload"}
                    disabled={busy || !data.mediaEnabled}
                    onPress={() => void pick(v.id, "photo" + i)}
                  />
                  {feedback(v.id, "photo" + i)}
                  {v.photos[i] && (
                    <Action
                      secondary
                      label="Remove"
                      disabled={busy}
                      onPress={() => remove(v.id, "photo" + i)}
                    />
                  )}
                </View>
              ))}
            </View>
            <AppText weight="semibold">
              Vehicle video (maximum 60 seconds / 30 MB)
            </AppText>
            {!!v.video && (
              <View style={styles.row}>
                <Action
                  secondary
                  label="Play video"
                  onPress={() =>
                    void Linking.openURL(v.video!).catch(() =>
                      Alert.alert("Unable to open video"),
                    )
                  }
                />
                <Action
                  secondary
                  label="Remove"
                  disabled={busy}
                  onPress={() => remove(v.id, "video")}
                />
              </View>
            )}
            <Action
              secondary
              label={v.video ? "Replace video" : "Upload video"}
              disabled={busy || !data.mediaEnabled}
              onPress={() => void pick(v.id, "video")}
            />
            {feedback(v.id, "video")}
          </WahanoCard>
        ))}
        {vehicle && (
          <WahanoCard backgroundColor={colors.paper} style={styles.card}>
            <AppText size="lg" weight="bold">
              {vehicle.id ? "Edit vehicle" : "Add vehicle"}
            </AppText>
            {vehicle.identityLocked && (
              <AppText size="xs">
                Verification-linked vehicle identity must be changed through
                admin.
              </AppText>
            )}
            <Field
              label="Registration number"
              value={vehicle.registration}
              locked={vehicle.identityLocked}
              onChange={(v) => updateVehicle("registration", v)}
            />
            <Field
              label="Vehicle type"
              value={vehicle.category}
              locked={vehicle.identityLocked}
              onChange={(v) => updateVehicle("category", v)}
            />
            <Field
              label="Brand"
              value={vehicle.make}
              locked={vehicle.identityLocked}
              onChange={(v) => updateVehicle("make", v)}
            />
            <Field
              label="Model"
              value={vehicle.model}
              onChange={(v) => updateVehicle("model", v)}
            />
            <Field
              label="Colour"
              value={vehicle.colour}
              onChange={(v) => updateVehicle("colour", v)}
            />
            <Field
              label="Seating capacity"
              value={vehicle.seats}
              numeric
              onChange={(v) => updateVehicle("seats", v)}
            />
            <View style={styles.row}>
              <AppText style={{ flex: 1 }}>
                Show registration on public profile
              </AppText>
              <Switch
                value={vehicle.showRegistration}
                onValueChange={(v) => updateVehicle("showRegistration", v)}
              />
            </View>
            <Action
              label="Save vehicle"
              disabled={busy}
              onPress={() =>
                void run(
                  () =>
                    saveVehicle({
                      ...vehicle,
                      seats:
                        vehicle.seats.trim() === ""
                          ? null
                          : Number(vehicle.seats),
                    }),
                  () => {
                    setVehicle(null);
                    Alert.alert("Saved", "Vehicle details updated.");
                  },
                )
              }
            />
            <Action
              secondary
              label="Cancel"
              disabled={busy}
              onPress={() => setVehicle(null)}
            />
          </WahanoCard>
        )}
        {!vehicle && data.vehicles.length === 0 && (
          <Action
            label="Add vehicle"
            disabled={busy}
            onPress={() => setVehicle(emptyVehicle())}
          />
        )}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  section: { padding: 16, gap: 14 },
  card: { borderWidth: 1, borderColor: "#ECEDF4", padding: 16, gap: 12 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.lavender,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: { width: 92, height: 92, borderRadius: 46 },
  row: { flexDirection: "row", gap: 8, alignItems: "center", flexWrap: "wrap" },
  field: { gap: 5 },
  input: {
    borderWidth: 1,
    borderColor: "#D2D8E7",
    borderRadius: 12,
    padding: 12,
    color: colors.ink,
    fontSize: 15,
    minHeight: 46,
    backgroundColor: colors.paper,
  },
  action: {
    backgroundColor: colors.action,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
  },
  secondary: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.heading,
  },
  message: { padding: 24, gap: 12, alignItems: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  mediaFeedback: { gap: 4, alignItems: "flex-start" },
  mediaSlot: { width: "47%", gap: 6 },
  photo: { width: "100%", aspectRatio: 1.5, borderRadius: 10 },
  empty: {
    width: "100%",
    aspectRatio: 1.5,
    backgroundColor: colors.lavender,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
