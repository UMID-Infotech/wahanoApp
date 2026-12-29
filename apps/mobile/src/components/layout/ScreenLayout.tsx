import { useInbox } from "../../context/InboxContext";
// apps/mobile/src/components/layout/ScreenLayout.tsx
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, type ReactNode } from "react";
import { ApiError, apiRequest } from "../../api/apiClient";
import { Alert, StyleSheet, View } from "react-native";

import type { FooterTabKey } from "../../constants/footerConstants";
import { useWallet } from "../../context/WalletContext";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
import Header from "../common/Header";
import Footer from "./Footer";

interface ScreenLayoutProps {
  // Which footer tab is highlighted on this screen.
  activeTab: FooterTabKey | null;
  children: ReactNode | ((confirmLogout: () => void) => ReactNode);
}

// Header + content + footer, shared by every main screen.
export default function ScreenLayout({
  activeTab,
  children,
}: ScreenLayoutProps) {
  const router = useRouter();
  const { status, user, refreshSession } = useSession();
  const wallet = useWallet();
  const inbox = useInbox();
  useFocusEffect(
    useCallback(() => {
      void wallet.refresh();
      void inbox.refresh();
    }, [wallet.refresh, inbox.refresh]),
  );

  const logout = async () => {
    try {
      const result = await apiRequest<{ success: boolean }>(
        "/api/auth/logout",
        { method: "POST" },
      );
      if (!result?.success) throw new Error();
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        Alert.alert(
          "Unable to log out",
          "Check your connection and try again.",
        );
        return;
      }
    }
    await refreshSession();
    router.replace("/");
  };

  const confirmLogout = () =>
    Alert.alert("Log out?", "You will need an OTP to sign in again.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: () => void logout() },
    ]);

  // The header "Login" button opens the in-app login page.
  const handleLoginPress = () => {
    router.push("/login");
  };

  const handleTabPress = (tab: FooterTabKey) => {
    if (tab === "home") router.navigate("/");
    if (tab === "menu") router.navigate("/menu");
    if (tab === "purchases") router.navigate("/my-purchase");
    if (tab === "rides") router.navigate("/rides");
  };

  return (
    <View style={styles.container}>
      <Header
        unreadCount={inbox.unread}
        onNotificationsPress={() =>
          router.navigate(
            status === "authenticated" ? "/notifications" : "/login",
          )
        }
        onHomePress={() => router.navigate("/")}
        userName={user?.name ?? null}
        isSessionLoading={status === "loading"}
        onLoginPress={handleLoginPress}
        availableCoins={wallet.data?.account.available}
        lockedCoins={wallet.data?.account.locked}
        onWalletPress={() => router.navigate("/wallet")}
        onAvatarPress={confirmLogout}
      />
      <View style={styles.body}>
        {typeof children === "function" ? children(confirmLogout) : children}
      </View>
      {activeTab && (
        <Footer activeTab={activeTab} onTabPress={handleTabPress} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  body: {
    flex: 1,
  },
});
