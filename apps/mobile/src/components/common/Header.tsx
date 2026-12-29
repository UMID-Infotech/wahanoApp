import { useCompany } from "../../context/CompanyContext";
import { testLocation } from "../../location/foreground";
import WahanoLogo from "./WahanoLogo";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LOGIN_BUTTON_LABEL } from "../../constants/authConstants";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { getInitials } from "../../utils/nameUtils";
import AppIcon from "./AppIcon";
import AppText from "./AppText";
import Button from "./Button";

interface HeaderProps {
  userName: string | null;
  isSessionLoading?: boolean;
  onLoginPress: () => void;
  onAvatarPress?: () => void;
  onHomePress?: () => void;
  onWalletPress?: () => void;
  onNotificationsPress?: () => void;
  avatarUrl?: string;
  availableCoins?: number;
  lockedCoins?: number;
  unreadCount?: number;
}

export default function Header({
  userName,
  isSessionLoading = false,
  onLoginPress,
  onAvatarPress,
  onHomePress,
  onWalletPress,
  onNotificationsPress,
  avatarUrl,
  availableCoins,
  lockedCoins,
  unreadCount = 0,
}: HeaderProps) {
  const company = useCompany();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width - insets.left - insets.right < 380;
  const side = compact ? spacing.md : 20;
  const [failedPhoto, setFailedPhoto] = useState("");
  const signedIn = userName !== null && !isSessionLoading;
  const hasBalance =
    signedIn &&
    availableCoins != null &&
    lockedCoins != null &&
    Number.isSafeInteger(availableCoins) &&
    Number.isSafeInteger(lockedCoins) &&
    availableCoins >= 0 &&
    lockedCoins >= 0;
  const available = hasBalance ? availableCoins.toLocaleString("en-IN") : "—";
  const locked = hasBalance ? lockedCoins.toLocaleString("en-IN") : "—";
  const count = signedIn ? unreadCount : 0;
  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: Math.max(20, insets.top),
          paddingLeft: insets.left + side,
          paddingRight: insets.right + side,
        },
      ]}
    >
      <View style={styles.row}>
        <Pressable
          accessibilityLabel={(company?.brandName ?? "WAHANO") + " home"}
          accessibilityRole={onHomePress ? "button" : "image"}
          onLongPress={__DEV__ ? testLocation : undefined}
          onPress={onHomePress}
          disabled={!onHomePress}
          style={styles.logo}
        >
          <WahanoLogo />
        </Pressable>
        <View style={styles.actions}>
          <Pressable
            style={[styles.wallet, compact && styles.smallWallet]}
            disabled={!onWalletPress}
            onPress={onWalletPress}
            accessibilityRole={onWalletPress ? "button" : "text"}
            accessibilityLabel={
              hasBalance
                ? `Wallet: ${available} available coins, ${locked} locked coins`
                : "Wallet balance unavailable"
            }
          >
            <AppIcon name="wallet" size={19} color={colors.action} />
            <View style={styles.amount}>
              <AppText
                numberOfLines={1}
                adjustsFontSizeToFit
                weight="bold"
                size="xs"
                color={colors.action}
              >
                {available} available
              </AppText>
              <AppText
                numberOfLines={1}
                adjustsFontSizeToFit
                weight="medium"
                size="xs"
                color={colors.action}
              >
                {locked} locked
              </AppText>
            </View>
          </Pressable>
          <Pressable
            style={styles.target}
            disabled={!onNotificationsPress}
            onPress={onNotificationsPress}
            accessibilityRole={onNotificationsPress ? "button" : "image"}
            accessibilityLabel={
              count > 0 ? count + " unread notifications" : "Notifications"
            }
          >
            <AppIcon
              name="notifications"
              size={25}
              color={colors.accent.yellow}
            />
            {count > 0 && (
              <View style={styles.badge}>
                <AppText color={colors.paper} weight="bold" size="xs">
                  {count > 99 ? "99+" : count}
                </AppText>
              </View>
            )}
          </Pressable>
          {isSessionLoading ? (
            <View style={styles.target} />
          ) : signedIn ? (
            <Pressable
              style={styles.target}
              disabled={!onAvatarPress}
              onPress={onAvatarPress}
              accessibilityLabel={"Signed in as " + userName}
              accessibilityRole={onAvatarPress ? "button" : "image"}
            >
              <View style={styles.avatar}>
                <AppText size="sm" weight="bold" color={colors.action}>
                  {getInitials(userName)}
                </AppText>
                {avatarUrl &&
                  avatarUrl !== failedPhoto &&
                  /^https:\/\//i.test(avatarUrl) && (
                    <Image
                      key={avatarUrl}
                      source={{ uri: avatarUrl }}
                      contentFit="cover"
                      style={StyleSheet.absoluteFill}
                      onError={() => setFailedPhoto(avatarUrl)}
                    />
                  )}
              </View>
            </Pressable>
          ) : (
            <Button
              label={LOGIN_BUTTON_LABEL}
              variant="light"
              onPress={onLoginPress}
              style={styles.login}
              accessibilityLabel="Login to your driver account"
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.action },
  row: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  logo: { width: 118, height: 60, flexShrink: 1 },
  actions: { flexDirection: "row", alignItems: "center" },
  wallet: {
    flexDirection: "row",
    minWidth: 115,
    maxWidth: 148,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    backgroundColor: colors.brand[100],
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  smallWallet: { minWidth: 102, maxWidth: 122, paddingHorizontal: spacing.xs },
  amount: { flexShrink: 1 },
  target: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  badge: {
    position: "absolute",
    right: 0,
    top: 0,
    minWidth: 17,
    minHeight: 17,
    paddingHorizontal: 3,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
  },
  login: { paddingHorizontal: spacing.sm },
});
