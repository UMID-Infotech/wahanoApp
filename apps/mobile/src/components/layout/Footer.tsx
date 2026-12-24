// apps/mobile/src/components/layout/Footer.tsx
import AppIcon from "../common/AppIcon";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  FOOTER_BOTTOM_MARGIN,
  FOOTER_HEIGHT,
  FOOTER_TABS,
  type FooterTabKey,
} from "../../constants/footerConstants";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { shadows } from "../../theme/shadows";
import AppText from "../common/AppText";

interface FooterProps {
  activeTab: FooterTabKey;
  onTabPress: (tab: FooterTabKey) => void;
}

// Floating bar at the bottom of the screen.
// Its parent must be a View with flex: 1.
export default function Footer({ activeTab, onTabPress }: FooterProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.container,
        shadows.floating,
        { bottom: insets.bottom + FOOTER_BOTTOM_MARGIN },
      ]}
    >
      {FOOTER_TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const tintColor = isActive ? colors.brand[600] : colors.paper;

        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onTabPress(tab.key)}
            style={[styles.tab, isActive && styles.tabActive]}
          >
            <AppIcon
              name={isActive ? tab.activeIcon : tab.icon}
              size={22}
              color={tintColor}
            />
            <AppText size="xs" weight="bold" color={tintColor} numberOfLines={1}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    height: FOOTER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.xs,
    borderRadius: radius.xl,
    backgroundColor: colors.brand[600],
  },
  tab: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: radius.xl,
  },
  tabActive: {
    backgroundColor: colors.accent.yellow,
  },
});