import { useCompany } from "../../context/CompanyContext";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { assetUrl } from "../../../../../packages/theme/driver";
import { colors } from "../../theme/colors";

const localLogo = require("../../../assets/images/wahano-logo-light.png");
const fallbackLogoUrl = assetUrl(
  Constants.expoConfig?.extra?.imageKitEndpoint || "",
  "branding/logos/wahano-logo-white.svg",
);

// The parent controls size and accessibility on each screen.
export default function WahanoLogo() {
  const company = useCompany();
  const logoUrl = company?.logoUrl || fallbackLogoUrl;
  const [loadedLogo, setLoadedLogo] = useState("");
  return (
    <>
      {loadedLogo !== logoUrl && (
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
          onLoad={() => setLoadedLogo(logoUrl)}
          onError={() => setLoadedLogo("")}
        />
      )}
    </>
  );
}
