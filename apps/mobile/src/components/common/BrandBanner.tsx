import { View } from "react-native";
import { driverTheme as theme } from "../../../../../packages/theme/driver";
import AppText from "./AppText";

type Props = {
  title?: string;
  heading: string;
  tagline: string;
  description: string;
};

export default function BrandBanner({
  title,
  heading,
  tagline,
  description,
}: Props) {
  const { banner, navy, yellow, white } = theme;
  const centered = { textAlign: "center" } as const;
  return (
    <View
      style={{
        backgroundColor: navy,
        borderRadius: banner.radius,
        paddingVertical: banner.vertical,
        paddingHorizontal: banner.horizontal,
        gap: theme.spacing.lg,
      }}
    >
      {!!title && (
        <AppText size="title" weight="bold" color={white} style={centered}>
          {title}
        </AppText>
      )}
      <AppText size="heading" weight="bold" color={yellow} style={centered}>
        {heading}
      </AppText>
      <AppText size="lg" weight="medium" color={white} style={centered}>
        {tagline}
      </AppText>
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: yellow,
          paddingTop: banner.dividerGap,
        }}
      >
        <AppText size="md" color={white} style={centered}>
          {description}
        </AppText>
      </View>
    </View>
  );
}
