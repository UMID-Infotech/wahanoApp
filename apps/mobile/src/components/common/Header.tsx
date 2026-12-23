import Constants from "expo-constants";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { assetUrl } from "../../../../../packages/theme/driver";
import { LOGIN_BUTTON_LABEL } from "../../constants/authConstants";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { getInitials } from "../../utils/nameUtils";
import AppIcon from "./AppIcon";
import AppText from "./AppText";
import Button from "./Button";

const localLogo = require("../../../assets/images/wahano-logo-light.png");
const logoUrl = assetUrl(
  Constants.expoConfig?.extra?.imageKitEndpoint || "",
  "branding/logos/wahano-logo-white.svg",
);

interface HeaderProps {
  userName: string | null;
  isSessionLoading?: boolean;
  onLoginPress: () => void;
  onAvatarPress?: () => void;
  onHomePress?: () => void;
  onWalletPress?: () => void;
  onNotificationsPress?: () => void;
  onLocationPress?: () => void;
  avatarUrl?: string;
  balancePaise?: number;
  unreadCount?: number;
  city?: string;
  stateName?: string;
}

export default function Header({
  userName,
  isSessionLoading = false,
  onLoginPress,
  onAvatarPress,
  onHomePress,
  onWalletPress,
  onNotificationsPress,
  onLocationPress,
  avatarUrl,
  balancePaise,
  unreadCount = 0,
  city,
  stateName,
}: HeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width - insets.left - insets.right < 380;
  const side = compact ? spacing.md : 20;
  const [loadedLogo, setLoadedLogo] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState("");
  const signedIn = userName !== null && !isSessionLoading;
  const balance =
    signedIn && balancePaise != null && Number.isSafeInteger(balancePaise)
      ? "₹" +
        (balancePaise / 100).toLocaleString("en-IN", {
          maximumFractionDigits: 2,
        })
      : "₹ —";
  const count = signedIn ? unreadCount : 0;
  const location =
    [city?.trim(), stateName?.trim()].filter(Boolean).join(", ") ||
    "Select city";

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
          accessibilityLabel="Wahano home"
          accessibilityRole={onHomePress ? "button" : "image"}
          onPress={onHomePress}
          disabled={!onHomePress}
          style={styles.logo}
        >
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
        </Pressable>
        <View style={styles.actions}>
          <Pressable
            style={[styles.wallet, compact && styles.smallWallet]}
            disabled={!onWalletPress}
            onPress={onWalletPress}
            accessibilityRole={onWalletPress ? "button" : "text"}
            accessibilityLabel={
              balance === "₹ —"
                ? "Wallet balance unavailable"
                : "Wallet balance " + balance
            }
          >
            <AppIcon name="wallet" size={19} color={colors.action} />
            <AppText
              numberOfLines={1}
              adjustsFontSizeToFit
              weight="semibold"
              size="sm"
              style={styles.amount}
              color={colors.action}
            >
              {balance}
            </AppText>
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
      <Pressable
        style={styles.location}
        disabled={!onLocationPress}
        onPress={onLocationPress}
        accessibilityRole={onLocationPress ? "button" : "text"}
        accessibilityLabel={location}
      >
        <AppIcon
          name="location-outline"
          size={16}
          color={colors.accent.yellow}
        />
        <AppText
          numberOfLines={1}
          color={colors.paper}
          weight="semibold"
          size="sm"
          style={styles.city}
        >
          {location}
        </AppText>
        <AppIcon name="chevron-down" size={14} color={colors.accent.yellow} />
      </Pressable>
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
    minWidth: 81,
    maxWidth: 112,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    backgroundColor: colors.brand[100],
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
  },
  smallWallet: { minWidth: 66, maxWidth: 88, paddingHorizontal: spacing.xs },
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
  location: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    maxWidth: "100%",
    minHeight: 40,
    gap: spacing.sm,
  },
  city: { flexShrink: 1 },
});
