// apps/mobile/src/components/layout/ScreenLayout.tsx
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import type { FooterTabKey } from "../../constants/footerConstants";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
import Header from "../common/Header";
import Footer from "./Footer";

interface ScreenLayoutProps {
  // Which footer tab is highlighted on this screen.
  activeTab: FooterTabKey;
  children: ReactNode;
}

// Header + content + footer, shared by every main screen.
export default function ScreenLayout({
  activeTab,
  children,
}: ScreenLayoutProps) {
  const router = useRouter();
  const { status, user } = useSession();

  // The header "Login" button opens the in-app login page.
  const handleLoginPress = () => {
    router.push("/login");
  };

  const handleTabPress = (tab: FooterTabKey) => {
    // Only Home has a screen so far. Other tabs are linked as they are built.
    if (tab === "home") router.navigate("/");
  };

  return (
    <View style={styles.container}>
      <Header
        onHomePress={() => router.navigate("/")}
        userName={user?.name ?? null}
        isSessionLoading={status === "loading"}
        onLoginPress={handleLoginPress}
      />
      <View style={styles.body}>{children}</View>
      <Footer activeTab={activeTab} onTabPress={handleTabPress} />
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