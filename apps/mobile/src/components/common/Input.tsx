import { isLoaded } from "expo-font";
// apps/mobile/src/components/common/Input.tsx
import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native";

import { colors } from "../../theme/colors";
import { families, fontSizes } from "../../theme/typography";
import { spacing } from "../../theme/spacing";
import AppText from "./AppText";

interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // Fixed text before the field, for example "+91".
  prefix?: string;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  errorMessage?: string | null;
  onSubmitEditing?: () => void;
}

// Outlined text field with its label sitting on the top border.
export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  prefix,
  keyboardType = "default",
  maxLength,
  errorMessage,
  onSubmitEditing,
}: InputProps) {
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const hasError = Boolean(errorMessage);
  const borderColor = hasError
    ? colors.danger
    : isFocused
      ? colors.brand[600]
      : colors.copy[400];

  return (
    <View>
      <View style={[styles.field, { borderColor }]}>
        <AppText
          size="xs"
          color={hasError ? colors.danger : colors.copy[700]}
          style={styles.label}
          importantForAccessibility="no"
        >
          {label}
        </AppText>

        {prefix ? (
          <AppText size="md" color={colors.copy[900]} style={styles.prefix}>
            {prefix}
          </AppText>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.copy[400]}
          keyboardType={keyboardType}
          maxLength={maxLength}
          accessibilityLabel={prefix ? label + ", " + prefix : label}
          selectionColor={colors.action}
          autoComplete="tel"
          textContentType="telephoneNumber"
          returnKeyType="done"
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            isLoaded(families.regular) && { fontFamily: families.regular },
          ]}
        />
      </View>

      {hasError ? (
        <AppText
          size="xs"
          color={colors.danger}
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {errorMessage}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: 6,
    backgroundColor: colors.paper,
  },
  label: {
    position: "absolute",
    top: -9,
    left: spacing.sm,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.paper,
  },
  prefix: {
    letterSpacing: 0.3,
  },
  input: {
    flex: 1,
    minHeight: 48,
    padding: 0,
    fontSize: fontSizes.md,
    color: colors.copy[900],
  },
  error: {
    marginTop: spacing.xs,
    marginLeft: spacing.xs,
  },
});
