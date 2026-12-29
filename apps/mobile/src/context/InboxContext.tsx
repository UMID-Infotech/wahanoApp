import { createContext, useContext, useEffect, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import Constants from "expo-constants";
import { isRunningInExpoGo } from "expo";
import { useRouter } from "expo-router";
import { apiRequest } from "../api/apiClient";
import { useAccountResource } from "../hooks/useAccountData";
import { useSession } from "../hooks/useSession";

export const inboxPath = "/api/driver/notifications";
const count = () =>
  apiRequest<{ unreadCount: number }>(inboxPath + "/unread-count");
const Inbox = createContext({ unread: 0, refresh: async () => {} });
export const useInbox = () => useContext(Inbox);
// Use the same runtime check as expo-notifications before importing it.
const native =
  (Platform.OS === "android" || Platform.OS === "ios") && !isRunningInExpoGo();
export const deviceStatus = () =>
  native
    ? apiRequest<{ enabled: boolean; registered: boolean }>(inboxPath + "/device")
    : Promise.resolve({ enabled: false, registered: false });
export async function changePush(
  enable: boolean,
  devicePushToken?: import("expo-notifications").DevicePushToken,
) {
  let token: string | null = null;
  if (enable) {
    if (!native)
      throw new Error("Device alerts require a native WAHANO build.");
    const n = await import("expo-notifications");
    if (Platform.OS === "android")
      await n.setNotificationChannelAsync("wahano", {
        name: "WAHANO updates",
        importance: n.AndroidImportance.DEFAULT,
      });
    if (!(await n.requestPermissionsAsync()).granted)
      throw new Error(
        "Allow notifications in device settings to enable alerts.",
      );
    const projectId =
      Constants.easConfig?.projectId ??
      Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) throw new Error("Push configuration unavailable.");
    token = (await n.getExpoPushTokenAsync({ projectId, devicePushToken }))
      .data;
  }
  await apiRequest(inboxPath + "/device", { method: "POST", body: { token } });
}
export function InboxProvider({ children }: { children: ReactNode }) {
  const { user, status } = useSession();
  const { data, refresh } = useAccountResource(count);
  const router = useRouter();
  const id = status === "authenticated" ? user?.id : undefined;
  useEffect(() => {
    if (!id) return;
    const timer = setInterval(() => {
      if (AppState.currentState === "active") void refresh();
    }, 60000);
    const focus = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    let alive = true;
    const listeners: { remove: () => void }[] = [];
    if (native)
      void import("expo-notifications")
        .then((n) => {
          if (!alive) return;
          n.setNotificationHandler({
            handleNotification: async () => ({
              shouldShowBanner: true,
              shouldShowList: true,
              shouldSetBadge: false,
              shouldPlaySound: false,
            }),
          });
          const open = (
            response: import("expo-notifications").NotificationResponse,
          ) => {
            if (
              response.notification.request.content.data?.screen !==
                "notifications" ||
              !alive
            )
              return;
            n.clearLastNotificationResponse();
            router.navigate("/notifications");
          };
          listeners.push(
            n.addNotificationResponseReceivedListener(open),
            n.addNotificationReceivedListener(() => void refresh()),
            n.addPushTokenListener((deviceToken) => {
              void deviceStatus()
                .then((s) => {
                  if (alive && s.enabled && s.registered)
                    return changePush(true, deviceToken);
                })
                .catch(() => {});
            }),
          );
          const last = n.getLastNotificationResponse();
          if (last) open(last);
        })
        .catch(() => {});
    return () => {
      alive = false;
      clearInterval(timer);
      focus.remove();
      listeners.forEach((l) => l.remove());
    };
  }, [id, refresh, router]);
  return (
    <Inbox.Provider value={{ refresh, unread: data?.unreadCount ?? 0 }}>
      {children}
    </Inbox.Provider>
  );
}
