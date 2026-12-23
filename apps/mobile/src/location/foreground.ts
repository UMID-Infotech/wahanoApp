import * as Location from "expo-location";
import { useEffect } from "react";
import { Alert, AppState, Linking, Platform } from "react-native";
import { useSession } from "../hooks/useSession";
import { resolveAddress } from "./address";
import { captureLocation, type DeviceLocation } from "./capture";

const device: DeviceLocation = {
  active: () => AppState.currentState === "active",
  permission: Location.getForegroundPermissionsAsync,
  request: Location.requestForegroundPermissionsAsync,
  enabled: Location.hasServicesEnabledAsync,
  position: () => Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
    mayShowUserSettingsDialog: false,
  }),
};

// Start and end actions must each request a separate fresh fix.
export async function captureCurrentLocation(current: () => boolean = () => true) {
  const active = () => current() && device.active();
  const fix = await captureLocation({ ...device, active });
  if (fix.status !== "ok") return fix;
  return resolveAddress(fix, Location.reverseGeocodeAsync, active);
}

let busy = false;
async function check(test: boolean, current: () => boolean) {
  if (busy || !current() || !device.active()) return;
  busy = true;
  const result = await captureCurrentLocation(current);
  busy = false;
  if (!current() || !device.active() || result.status === "inactive") return;
  if (result.status === "ok") {
    if (test) {
      const accuracy = result.accuracy == null ? "Unavailable" : Math.round(result.accuracy) + " m";
      const place = result.place;
      const summary = [
        result.address,
        place && [place.city, place.state, place.postalCode].filter(Boolean).join(" · "),
        "Accuracy: " + accuracy,
        "Time: " + new Date(result.capturedAt).toLocaleTimeString(),
      ].filter(Boolean).join("\n");
      Alert.alert(place ? "Location received" : "GPS received", summary,
        place ? [{ text: "OK" }] : [
          { text: "Close", style: "cancel" },
          { text: "Retry", onPress: () => void check(true, current) },
        ]);
    }
    return;
  }
  const messages = {
    disabled: "Turn on Location in your phone settings, then retry.",
    blocked: "Allow location while using the app in Settings.",
    denied: "You can continue without location and try again later.",
    unavailable: "A fresh location is unavailable. Try again in an open area.",
    timeout: "Location took too long. Please retry.",
  };
  Alert.alert("Location unavailable", messages[result.status], [
    { text: "Later", style: "cancel" },
    result.status === "blocked"
      ? { text: "Settings", onPress: () => { void Linking.openSettings().catch(() => Alert.alert("Open your phone settings to change permissions.")); } }
      : { text: "Retry", onPress: () => void check(test, current) },
  ]);
}

function explain(test: boolean, current: () => boolean) {
  Alert.alert(test ? "Test GPS and address" : "Set up ride location",
    "Use your phone’s location service to check your current location and address once. This check is not saved or sent to Wahano.",
    [{ text: "Later", style: "cancel" },
     { text: "Continue", onPress: () => void check(test, current) }]);
}

// Check only on first permission setup. Opening the app with an existing
// permission must not trigger a location capture on every session restore.
export function DriverLocationSetup() {
  const { status, user } = useSession();
  useEffect(() => {
    if (Platform.OS === "web" || status !== "authenticated" || !user?.id) return;
    let current = true;
    void device.permission().then(permission => {
      if (current && device.active() && permission.status === "undetermined") {
        explain(false, () => current);
      }
    }).catch(() => { /* An unavailable location must not block sign-in. */ });
    return () => { current = false; };
  }, [status, user?.id]);
  return null;
}

export function testLocation() {
  if (__DEV__ && !busy && Platform.OS !== "web") explain(true, () => true);
}
