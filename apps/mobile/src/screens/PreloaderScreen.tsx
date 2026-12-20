// apps/mobile/src/screens/PreloaderScreen.tsx
import { Image, StatusBar, StyleSheet, View } from "react-native";

import { PRELOADER_BACKGROUND_COLOR } from "../constants/preloaderConstants";

const preloaderImage = require("../../assets/images/preloader.jpeg");

export default function PreloaderScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Image source={preloaderImage} style={styles.image} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PRELOADER_BACKGROUND_COLOR,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});