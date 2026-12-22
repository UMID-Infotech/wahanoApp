// apps/mobile/src/components/common/ImageKitImage.tsx
import { useState, type ReactNode } from "react";
import {
  Image,
  type ImageResizeMode,
  type ImageStyle,
  type StyleProp,
} from "react-native";

const isRemoteUrl = (value: string): boolean => /^https?:\/\//i.test(value);

interface ImageKitImageProps {
  uri: string | null | undefined;
  style: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  // Shown when there is no valid image link or the image fails to load.
  fallback: ReactNode;
  accessibilityLabel?: string;
}

export default function ImageKitImage({
  uri,
  style,
  resizeMode = "cover",
  fallback,
  accessibilityLabel,
}: ImageKitImageProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);

  if (!uri || !isRemoteUrl(uri) || failedUri === uri) {
    return <>{fallback}</>;
  }

  return (
    <Image
      source={{ uri }}
      style={style}
      resizeMode={resizeMode}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      onError={() => setFailedUri(uri)}
    />
  );
}