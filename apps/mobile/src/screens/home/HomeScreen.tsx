// apps/mobile/src/screens/home/HomeScreen.tsx
import { useState } from "react";
import { Alert, Linking, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import AppText from "../../components/common/AppText";
import Header from "../../components/common/Header";
import Footer from "../../components/layout/Footer";
import { WEB_BASE_URL } from "../../config/environment";
import { DRIVER_LOGIN_PATH } from "../../constants/authConstants";
import {
  DEFAULT_FOOTER_TAB,
  FOOTER_BOTTOM_MARGIN,
  FOOTER_HEIGHT,
  type FooterTabKey,
} from "../../constants/footerConstants";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { status, user } = useSession();
  // Only highlights the tab for now. Real screens will be linked later.
  const [activeTab, setActiveTab] = useState<FooterTabKey>(DEFAULT_FOOTER_TAB);

  const handleLoginPress = () => {
    Linking.openURL(`${WEB_BASE_URL}${DRIVER_LOGIN_PATH}`).catch(() => {
      Alert.alert("Unable to open the login page", "Please try again.");
    });
  };

  return (
    <View style={styles.container}>
      <Header
        userName={user?.name ?? null}
        isSessionLoading={status === "loading"}
        onLoginPress={handleLoginPress}
      />

      <View
        style={[
          styles.content,
          {
            paddingBottom:
              FOOTER_HEIGHT + FOOTER_BOTTOM_MARGIN + insets.bottom + spacing.lg,
          },
        ]}
      >
        <AppText size="xl" weight="semibold">
          This is the Home Page
        </AppText>
      </View>

      <Footer activeTab={activeTab} onTabPress={setActiveTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});