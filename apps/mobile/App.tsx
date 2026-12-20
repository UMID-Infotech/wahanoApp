// apps/mobile/App.tsx
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { PRELOADER_DURATION_MS } from "./src/constants/preloaderConstants";
import { AuthProvider } from "./src/context/AuthContext";
import PreloaderScreen from "./src/screens/PreloaderScreen";
import HomeScreen from "./src/screens/home/HomeScreen";

export default function App() {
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
        {isLoading ? <PreloaderScreen /> : <HomeScreen />}
      </AuthProvider>
    </SafeAreaProvider>
  );
}