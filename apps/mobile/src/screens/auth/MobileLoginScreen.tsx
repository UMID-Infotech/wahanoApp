import { useCompany } from "../../context/CompanyContext";
// apps/mobile/src/screens/auth/MobileLoginScreen.tsx
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSession } from "../../hooks/useSession";
import { apiRequest, ApiError } from "../../api/apiClient";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import WahanoLogo from "../../components/common/WahanoLogo";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { WEB_BASE_URL } from "../../config/environment";
import {
  LINK_OPEN_ERROR,
  LINK_UNAVAILABLE_MESSAGE,
  LINK_UNAVAILABLE_TITLE,
  LOGIN_BADGE,
  LOGIN_BUTTON_LABEL,
  LOGIN_HELP_PROMPT,
  LOGIN_PHONE_ERROR,
  LOGIN_PHONE_HELPER,
  LOGIN_PHONE_LABEL,
  LOGIN_PHONE_PLACEHOLDER,
  LOGIN_PRIVACY_LABEL,
  LOGIN_SUBTITLE,
  LOGIN_SUPPORT_LABEL,
  LOGIN_TERMS_LABEL,
  LOGIN_TERMS_PREFIX,
  LOGIN_TITLE,
  OTP_PATTERN,
  PHONE_COUNTRY_CODE,
  nationalNumber,
  PHONE_PATTERN,
  PRIVACY_POLICY_PATH,
  SUPPORT_URL,
  TERMS_URL,
} from "../../constants/loginConstants";
import { colors } from "../../theme/colors";
import { radius, spacing } from "../../theme/spacing";
import { shadows } from "../../theme/shadows";

const loginCar = require("../../../assets/images/login-car.png");

// Opens a link, or says clearly that it is not available yet.
const openLink = (url: string) => {
  if (!url) {
    Alert.alert(LINK_UNAVAILABLE_TITLE, LINK_UNAVAILABLE_MESSAGE);
    return;
  }
  Linking.openURL(url).catch(() => Alert.alert(LINK_OPEN_ERROR));
};

export default function MobileLoginScreen() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const heroHeight = Math.max(
    insets.top + 172,
    Math.min((width * 355) / 390, height * 0.42, 390),
  );
  const top = Math.max(insets.top, heroHeight * 0.17);
  const artHeight = heroHeight - top;
  const [phone, setPhone] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Keep the entered value editable after validation.
  const handlePhoneChange = (text: string) => {
    setPhone(nationalNumber(text));
    setErrorMessage(null);
    setNotice(null);
  };

  const router = useRouter();
  const { intent } = useLocalSearchParams<{ intent?: string }>();
  const { status, refreshSession } = useSession();
  const [sms, setSms] = useState(false);
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [verified, setVerified] = useState(false);
  useEffect(() => {
    if (status === "authenticated")
      router.replace(
        intent === "chalan-pay"
          ? { pathname: "/complaints", params: { intent: "chalan-pay" } }
          : "/",
      );
  }, [status, router, intent]);
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [deadline]);

  const submit = async (resend = false) => {
    if (busy) return;
    Keyboard.dismiss();
    setNotice(null);
    setErrorMessage(null);
    if (!PHONE_PATTERN.test(phone)) return setErrorMessage(LOGIN_PHONE_ERROR);
    setBusy(true);
    try {
      if (!challenge || resend) {
        const result = await apiRequest<{
          channel: "sms" | "demo";
          challenge: string;
          resendSeconds: number;
        }>("/api/auth/driver-otp/request", { method: "POST", body: { phone } });
        if (!result?.challenge) throw new Error();
        setSms(result.channel === "sms");
        setChallenge(result.challenge);
        setCode("");
        setSeconds(result.resendSeconds);
        setDeadline(Date.now() + result.resendSeconds * 1000);
      } else {
        if (!verified) {
          if (!OTP_PATTERN.test(code))
            return setErrorMessage("Enter the four-digit code.");
          const result = await apiRequest<{ success: boolean }>(
            "/api/auth/driver-otp/verify",
            { method: "POST", body: { phone, challenge, code } },
          );
          if (!result?.success) throw new Error();
          setVerified(true);
          setCode("");
        }
        await refreshSession();
        setNotice("If Home does not open, retry the session check.");
      }
    } catch (error) {
      setNotice(
        error instanceof ApiError
          ? error.message
          : "Cannot reach the server. Check your connection.",
      );
    } finally {
      setBusy(false);
    }
  };
  const handleSubmit = () => void submit();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      >
        <View style={[styles.hero, { height: heroHeight, paddingTop: top }]}>
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={brand}
            style={[styles.logo, { height: artHeight * 0.4 }]}
          >
            <WahanoLogo />
          </View>
          <Image
            source={loginCar}
            resizeMode="contain"
            accessible={false}
            style={[styles.car, { height: artHeight * 0.52 }]}
          />
        </View>

        <View style={[styles.card, shadows.card]}>
          <View style={styles.badge}>
            <AppText
              size="xs"
              weight="bold"
              color={colors.action}
              style={styles.badgeText}
            >
              {LOGIN_BADGE}
            </AppText>
          </View>

          <View style={styles.heading}>
            <AppText
              size="xxl"
              weight="bold"
              color={colors.heading}
              accessibilityRole="header"
              style={styles.centered}
            >
              {challenge ? "Verify mobile number" : LOGIN_TITLE}
            </AppText>
            <AppText size="sm" color={colors.copy[500]} style={styles.centered}>
              {challenge ? "+91 " + phone : LOGIN_SUBTITLE}
            </AppText>
          </View>

          <View style={styles.form}>
            {challenge ? (
              <>
                {!verified && (
                  <Input
                    label="4-digit verification code"
                    value={code}
                    keyboardType="number-pad"
                    maxLength={4}
                    errorMessage={errorMessage}
                    onChangeText={(value) => {
                      setCode(value.replace(/\D/g, ""));
                      setErrorMessage(null);
                      setNotice(null);
                    }}
                    onSubmitEditing={handleSubmit}
                  />
                )}
                <AppText size="sm" style={styles.centered}>
                  {verified
                    ? "Code verified."
                    : sms
                      ? "Enter the code sent by SMS. Valid for 5 minutes."
                      : "Demo only · Check the server terminal for " +
                        challenge.slice(0, 6) +
                        ". Valid for 5 minutes."}
                </AppText>
                {!verified && (
                  <Button
                    disabled={busy || seconds > 0}
                    variant="light"
                    label={
                      seconds ? "Resend in " + seconds + "s" : "Resend code"
                    }
                    onPress={() => void submit(true)}
                  />
                )}
                <Button
                  disabled={busy}
                  variant="light"
                  label="Change number"
                  onPress={() => {
                    setChallenge("");
                    setCode("");
                    setNotice(null);
                    setErrorMessage(null);
                    setVerified(false);
                  }}
                />
              </>
            ) : (
              <>
                <Input
                  label={LOGIN_PHONE_LABEL}
                  value={phone}
                  onChangeText={(value) => {
                    if (!busy) handlePhoneChange(value);
                  }}
                  placeholder={LOGIN_PHONE_PLACEHOLDER}
                  prefix={PHONE_COUNTRY_CODE}
                  keyboardType="number-pad"
                  errorMessage={errorMessage}
                  onSubmitEditing={handleSubmit}
                />
                <AppText
                  size="xs"
                  color={colors.copy[500]}
                  style={styles.centered}
                >
                  {LOGIN_PHONE_HELPER}
                </AppText>
              </>
            )}
            {notice ? (
              <AppText
                size="sm"
                color={colors.copy[700]}
                accessibilityLiveRegion="polite"
                style={styles.notice}
              >
                {notice}
              </AppText>
            ) : null}

            <Button
              style={styles.submit}
              disabled={busy}
              label={
                busy
                  ? "Please wait…"
                  : verified
                    ? "Retry session"
                    : challenge
                      ? "Verify & continue"
                      : LOGIN_BUTTON_LABEL
              }
              variant="dark"
              fullWidth
              onPress={handleSubmit}
            />
          </View>

          <AppText size="xs" color={colors.copy[500]} style={styles.legal}>
            {LOGIN_TERMS_PREFIX}
            {"\n"}
            <AppText
              size="xs"
              weight="semibold"
              color={colors.action}
              accessibilityRole="link"
              onPress={() => openLink(TERMS_URL)}
            >
              {LOGIN_TERMS_LABEL}
            </AppText>
            {"  and  "}
            <AppText
              size="xs"
              weight="semibold"
              color={colors.action}
              accessibilityRole="link"
              onPress={() => openLink(`${WEB_BASE_URL}${PRIVACY_POLICY_PATH}`)}
            >
              {LOGIN_PRIVACY_LABEL}
            </AppText>
          </AppText>
        </View>

        <View style={styles.help}>
          <AppText size="sm" color={colors.copy[500]}>
            {LOGIN_HELP_PROMPT}
          </AppText>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={LOGIN_SUPPORT_LABEL}
            onPress={() => openLink(SUPPORT_URL)}
            hitSlop={spacing.sm}
          >
            <AppText size="sm" weight="bold" color={colors.action}>
              {LOGIN_SUPPORT_LABEL}
            </AppText>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  hero: {
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.action,
    experimental_backgroundImage: `linear-gradient(180deg, ${colors.action} 0%, ${colors.action} 43%, ${colors.brand[400]} 80%, ${colors.paper} 100%)`,
  },
  logo: { width: "81%", maxWidth: 340 },
  car: { width: "82%", maxWidth: 350, marginBottom: spacing.sm },
  card: {
    width: "90%",
    maxWidth: 420,
    alignSelf: "center",
    marginTop: 10,
    alignItems: "center",
    gap: spacing.lg,
    paddingVertical: 26,
    paddingHorizontal: 20,
    borderRadius: spacing.xl,
    backgroundColor: colors.paper,
  },
  badge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accent.yellow,
  },
  badgeText: {
    letterSpacing: 1.5,
  },
  heading: {
    alignItems: "center",
    gap: spacing.sm,
  },
  centered: {
    textAlign: "center",
  },
  form: {
    width: "100%",
    gap: 14,
    marginTop: spacing.sm,
  },
  submit: { minHeight: 56, borderRadius: radius.lg },
  notice: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.brand[50],
    textAlign: "center",
  },
  legal: {
    textAlign: "center",
    lineHeight: 18,
  },
  help: {
    alignItems: "center",
    gap: spacing.xs,
    paddingTop: spacing.xl,
  },
});
