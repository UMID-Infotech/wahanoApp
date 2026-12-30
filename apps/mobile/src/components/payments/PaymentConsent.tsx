import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import { EMPTY_TERMS, legalLocales } from "../../api/legal";
import type { PaymentConsentState } from "../../hooks/usePaymentConsent";
import AppText from "../common/AppText";
import AppIcon from "../common/AppIcon";
import Button from "../common/Button";
import { colors } from "../../theme/colors";

export default function PaymentConsent({
  consent,
  disabled,
}: {
  consent: PaymentConsentState;
  disabled?: boolean;
}) {
  const router = useRouter();
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {legalLocales.map((l) => (
          <Pressable
            key={l.id}
            accessibilityRole="button"
            accessibilityState={{ selected: consent.locale === l.id, disabled }}
            disabled={disabled}
            onPress={() => consent.selectLocale(l.id)}
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor:
                consent.locale === l.id ? colors.lavender : colors.paper,
            }}
          >
            <AppText size="sm">{l.label}</AppText>
          </Pressable>
        ))}
      </View>
      {consent.current && (
        <AppText size="sm">
          Version {consent.current.version}
          {consent.current.locale !== consent.locale
            ? " · English fallback"
            : ""}
        </AppText>
      )}
      {[
        undefined,
        ...(consent.current?.policy ? [consent.current.policy.serviceId] : []),
      ].map((service) => (
        <Pressable
          key={service ?? "payment"}
          accessibilityRole="link"
          disabled={disabled || !consent.current}
          onPress={() =>
            consent.current &&
            router.push({
              pathname: "/terms",
              params: {
                locale: consent.locale,
                ...(service ? { service } : {}),
              },
            })
          }
        >
          <AppText
            weight="semibold"
            color={colors.link}
            style={{ textDecorationLine: "underline" }}
          >
            {service
              ? "Service Terms & Conditions"
              : "Payment Terms & Conditions"}
          </AppText>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: consent.checked,
          disabled: disabled || !consent.available,
        }}
        disabled={disabled || !consent.available}
        onPress={consent.toggle}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          minHeight: 44,
        }}
      >
        <AppIcon
          name={consent.checked ? "checkbox-outline" : "square-outline"}
          size={24}
          color={colors.heading}
        />
        <AppText style={{ flex: 1 }}>
          I have read and agree to the Payment Terms &amp; Conditions
          {consent.current?.policy ? " and Service Terms & Conditions" : ""}.
        </AppText>
      </Pressable>
      {!consent.available && (
        <View>
          <AppText color={colors.danger}>
            {consent.loading
              ? "Checking published terms…"
              : consent.error
                ? "Unable to verify published terms. Payment is unavailable."
                : EMPTY_TERMS + " Payment is unavailable."}
          </AppText>
          {!consent.loading && (
            <Button
              label="Refresh terms"
              variant="light"
              disabled={disabled}
              onPress={consent.refresh}
            />
          )}
        </View>
      )}
    </View>
  );
}
