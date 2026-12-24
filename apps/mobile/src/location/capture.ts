import type { LocationObject, LocationPermissionResponse } from "expo-location";

type Permission = Pick<LocationPermissionResponse, "status" | "canAskAgain" | "granted">;
export interface DeviceLocation {
  permission(): Promise<Permission>;
  request(): Promise<Permission>;
  enabled(): Promise<boolean>;
  position(): Promise<LocationObject>;
  active(): boolean;
}

export type LocationResult =
  | { status: "ok"; lat: number; lng: number; accuracy: number | null; capturedAt: number }
  | { status: "denied" | "blocked" | "disabled" | "timeout" | "unavailable" | "inactive" };

// Each explicit capture requests a new fix. No storage, last-known fix or watcher.
export async function captureLocation(
  device: DeviceLocation,
  timeoutMs = 20000,
): Promise<LocationResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    if (!device.active()) return { status: "inactive" };
    let permission = await device.permission();
    if (!permission.granted && permission.canAskAgain && device.active()) {
      permission = await device.request();
    }
    if (!permission.granted) {
      return { status: permission.canAskAgain ? "denied" : "blocked" };
    }
    if (!device.active()) return { status: "inactive" };
    if (!(await device.enabled())) return { status: "disabled" };
    if (!device.active()) return { status: "inactive" };
    const fix = await Promise.race([
      device.position(),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), timeoutMs);
      }),
    ]);
    if (!device.active()) return { status: "inactive" };
    if (!fix) return { status: "timeout" };
    const { latitude: lat, longitude: lng, accuracy } = fix.coords;
    if (!Number.isFinite(lat) || Math.abs(lat) > 90 ||
        !Number.isFinite(lng) || Math.abs(lng) > 180 ||
        !Number.isFinite(fix.timestamp) || Math.abs(Date.now() - fix.timestamp) > 30000) {
      return { status: "unavailable" };
    }
    return { status: "ok", lat, lng, accuracy, capturedAt: fix.timestamp };
  } catch {
    return { status: "unavailable" };
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
