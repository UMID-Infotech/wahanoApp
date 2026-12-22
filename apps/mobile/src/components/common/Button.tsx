// apps/mobile/src/components/common/Button.tsx
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import AppText from "./AppText";

type ButtonVariant = "primary" | "light" | "dark";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  // Wide, taller button used for the main action of a form.
  fullWidth?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Button({
  label,
  onPress,
  variant = "primary",
  fullWidth = false,
  disabled = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const isLight = variant === "light";
  const isDark = variant === "dark";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isLight ? styles.light : isDark ? styles.dark : styles.primary,
        fullWidth && styles.fullWidth,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <AppText
        size={fullWidth ? "md" : "sm"}
        weight={fullWidth ? "medium" : "bold"}
        color={isLight ? colors.brand[600] : colors.paper}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 40,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.brand[600] },
  light: { backgroundColor: colors.paper },
  dark: { backgroundColor: colors.action },
  fullWidth: {
    width: "100%",
    minHeight: 54,
    borderRadius: radius.md,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
});