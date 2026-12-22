// apps/mobile/src/app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { PRELOADER_DURATION_MS } from "../constants/preloaderConstants";
import { AuthProvider } from "../context/AuthContext";
import PreloaderScreen from "../screens/PreloaderScreen";

// Root of the app: shared providers, the screen stack and the preloader.
export default function RootLayout() {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), PRELOADER_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaProvider>
      {/* AuthProvider starts checking the saved login while the preloader shows. */}
      <AuthProvider>
        <StatusBar style="light" />
        <View style={styles.root}>
          <Stack screenOptions={{ headerShown: false }} />
          {/* The preloader covers the screens until its time is over. */}
          {isLoading ? (
            <View style={styles.overlay}>
              <PreloaderScreen />
            </View>
          ) : null}
        </View>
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