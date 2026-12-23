import Constants from "expo-constants";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { assetUrl } from "../../../../../packages/theme/driver";
import { colors } from "../../theme/colors";

const localLogo = require("../../../assets/images/wahano-logo-light.png");
const logoUrl = assetUrl(
  Constants.expoConfig?.extra?.imageKitEndpoint || "",
  "branding/logos/wahano-logo-white.svg",
);

// The parent controls size and accessibility on each screen.
export default function WahanoLogo() {
  const [loadedLogo, setLoadedLogo] = useState(false);
  return (
    <>
      {!loadedLogo && (
        <Image
          source={localLogo}
          tintColor={colors.paper}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
          accessible={false}
        />
      )}
      {!!logoUrl && (
        <Image
          source={{ uri: logoUrl }}
          contentFit="contain"
          cachePolicy="memory-disk"
          style={StyleSheet.absoluteFill}
          accessible={false}
          onLoad={() => setLoadedLogo(true)}
          onError={() => setLoadedLogo(false)}
        />
      )}
    </>
  );
}
