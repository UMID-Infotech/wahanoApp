// apps/mobile/src/components/common/Header.tsx
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LOGIN_BUTTON_LABEL } from "../../constants/authConstants";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { getInitials } from "../../utils/nameUtils";
import AppText from "./AppText";
import Button from "./Button";

const logoImage = require("../../../assets/images/wahano-logo-light.png");

const LOGO_WIDTH = 120;
const LOGO_ASPECT_RATIO = 633 / 154;
const AVATAR_SIZE = 40;

interface HeaderProps {
  // Signed-in driver name. null = nobody is logged in.
  userName: string | null;
  // true while the app is still checking for a saved login.
  isSessionLoading?: boolean;
  onLoginPress: () => void;
  onAvatarPress?: () => void;
}

export default function Header({
  userName,
  isSessionLoading = false,
  onLoginPress,
  onAvatarPress,
}: HeaderProps) {
  const insets = useSafeAreaInsets();

  const renderRightSide = () => {
    if (isSessionLoading) {
      // Keeps the layout steady until we know if the driver is logged in.
      return <View style={styles.placeholder} />;
    }

    if (userName) {
      return (
        <Pressable
          accessibilityRole={onAvatarPress ? "button" : "image"}
          accessibilityLabel={`Signed in as ${userName}`}
          disabled={!onAvatarPress}
          onPress={onAvatarPress}
          style={styles.avatar}
        >
          <AppText size="md" weight="bold" color={colors.brand[600]}>
            {getInitials(userName)}
          </AppText>
        </Pressable>
      );
    }

    return (
      <Button
        label={LOGIN_BUTTON_LABEL}
        variant="light"
        onPress={onLoginPress}
        accessibilityLabel="Login to your driver account"
      />
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.row}>
        <Image
          source={logoImage}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="Wahano"
        />
        {renderRightSide()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.brand[600],
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: {
    width: LOGO_WIDTH,
    aspectRatio: LOGO_ASPECT_RATIO,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
  },
});