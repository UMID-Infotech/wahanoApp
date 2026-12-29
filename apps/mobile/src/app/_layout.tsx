import { InboxProvider } from "../context/InboxContext";
import { CompanyProvider } from "../context/CompanyContext";
import { DriverLocationSetup } from "../location/foreground";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
// apps/mobile/src/app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { PRELOADER_DURATION_MS } from "../constants/preloaderConstants";
import { WalletProvider } from "../context/WalletContext";
import { AuthProvider } from "../context/AuthContext";
import PreloaderScreen from "../screens/PreloaderScreen";

// Root of the app: shared providers, the screen stack and the preloader.
export default function RootLayout() {
  const [ready, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), PRELOADER_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider>
      {/* AuthProvider starts checking the saved login while the preloader shows. */}
      <AuthProvider>
        <CompanyProvider>
          <WalletProvider>
            {!isLoading && <DriverLocationSetup />}
            <StatusBar style="light" />
            <View style={styles.root}>
              {ready || fontError ? (
                <InboxProvider>
                  <Stack screenOptions={{ headerShown: false }} />
                </InboxProvider>
              ) : null}
              {/* The preloader covers the screens until its time is over. */}
              {isLoading || (!ready && !fontError) ? (
                <View style={styles.overlay}>
                  <PreloaderScreen />
                </View>
              ) : null}
            </View>
          </WalletProvider>
        </CompanyProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
