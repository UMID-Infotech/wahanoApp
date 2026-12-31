import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { useState, type ComponentProps } from "react";
import { View } from "react-native";
import { assetUrl, iconPath } from "../../../../../packages/theme/driver";

type Props = {
  name: NonNullable<ComponentProps<typeof Ionicons>["name"]>;
  assetPath?: string;
  preserveAssetColors?: boolean;
  size: number;
  color: string;
};

export default function AppIcon({
  name,
  size,
  color,
  assetPath,
  preserveAssetColors = false,
}: Props) {
  const endpoint = Constants.expoConfig?.extra?.imageKitEndpoint || "";
  const uri = assetUrl(endpoint, assetPath ?? iconPath(name));
  const [loaded, setLoaded] = useState("");
  const [failed, setFailed] = useState("");
  return (
    <View accessible={false} style={{ width: size, height: size }}>
      {(!uri || loaded !== uri || failed === uri) && (
        <Ionicons name={name} size={size} color={color} />
      )}
      {!!uri && failed !== uri && (
        <Image
          key={uri}
          source={{ uri }}
          cachePolicy="memory-disk"
          contentFit="contain"
          tintColor={preserveAssetColors ? undefined : color}
          accessible={false}
          style={{
            position: "absolute",
            width: size,
            height: size,
            opacity: loaded === uri ? 1 : 0,
          }}
          onLoad={() => setLoaded(uri)}
          onError={() => setFailed(uri)}
        />
      )}
    </View>
  );
}
