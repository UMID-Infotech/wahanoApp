import { useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { apiRequest } from "../../api/apiClient";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { WEB_BASE_URL } from "../../config/environment";
import {
  nationalNumber,
  PHONE_PATTERN,
  OTP_PATTERN,
} from "../../constants/loginConstants";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useServiceDetails } from "../../hooks/useServiceDetails";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";
import { pickLocalized } from "../../utils/localizedText";
import { DEFAULT_CONTENT_LOCALE } from "../../constants/homeConstants";

export default function CheckoutScreen({
  slug,
  plan,
}: {
  slug: string;
  plan: string;
}) {
  const { status, user, refreshSession } = useSession();
  const { data, status: catalogueStatus, retry } = useServiceDetails(slug);
  const service = data[0];
  const rate = service?.reviewPlans?.find((p) => p.id === plan);
  const safar =
    service?.code === "SAFAR_SURAKSHA"
      ? service.plans.find((p) => p.slug === plan)
      : undefined;
  const offer =
    service?.code === "REVIEW_RATING"
      ? rate
      : safar?.price &&
          !safar.price.isPlaceholder &&
          Number.isFinite(safar.price.totalAmount) &&
          safar.price.totalAmount >= 0 &&
          Number.isSafeInteger(safar.validityDays) &&
          safar.validityDays! > 0
        ? safar
        : undefined;
  const available =
    service && !service.comingSoon && service.purchaseEnabled && offer;
  const [phone, setPhone] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [resendAt, setResendAt] = useState(0);
  const bottom = useContentBottomPadding();
  async function send() {
    if (busy || Date.now() < resendAt || !available) return;
    if (!PHONE_PATTERN.test(phone))
      return setMessage("Enter a valid mobile number.");
    setBusy(true);
    setMessage("");
    try {
      const result = await apiRequest<{
        challenge: string;
        resendSeconds: number;
        channel: string;
      }>("/api/auth/driver-otp/request", { method: "POST", body: { phone } });
      setChallenge(result.challenge);
      setResendAt(Date.now() + result.resendSeconds * 1000);
      setCode("");
      setMessage(
        result.channel === "demo"
          ? "Local test: check the server terminal for the OTP."
          : "Enter the OTP sent to your number.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to send OTP.");
    } finally {
      setBusy(false);
    }
  }
  async function verify() {
    if (busy || !available || !OTP_PATTERN.test(code))
      return setMessage("Enter the four-digit OTP.");
    setBusy(true);
    setMessage("");
    try {
      await apiRequest("/api/auth/driver-otp/verify", {
        method: "POST",
        body: { phone, challenge, code },
      });
      await refreshSession();
      setMessage("Mobile number verified. Continue to payment.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to verify OTP.");
    } finally {
      setBusy(false);
    }
  }
  async function open() {
    if (busy || !available || status !== "authenticated") return;
    setBusy(true);
    setMessage("");
    try {
      const url = new URL(WEB_BASE_URL);
      if (url.protocol !== "https:" && !__DEV__)
        throw new Error("Secure checkout website is required.");
      const { grant } = await apiRequest<{ grant: string }>(
        "/api/auth/checkout-grant",
        { method: "POST" },
      );
      url.pathname = "/mobile-checkout";
      url.search = new URLSearchParams({ slug, plan }).toString();
      url.hash = new URLSearchParams({ grant }).toString();
      await Linking.openURL(url.toString());
      setMessage(
        "Checkout opened in your browser. Return here after completing payment.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not open checkout.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <ScreenLayout activeTab="menu">
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
      >
        <AppText size="xl" weight="bold">
          Purchase service
        </AppText>
        {catalogueStatus === "loading" ? (
          <AppText>Loading plan…</AppText>
        ) : catalogueStatus === "error" ? (
          <Button label="Retry loading plan" onPress={retry} />
        ) : !available ? (
          <AppText>This plan is unavailable for purchase.</AppText>
        ) : (
          <>
            <View style={styles.card}>
              <AppText weight="bold">{service.name}</AppText>
              <AppText>
                {rate?.name ??
                  pickLocalized(safar?.name, DEFAULT_CONTENT_LOCALE)}
              </AppText>
              <AppText>
                {rate?.validityDays ?? safar?.validityDays} days
              </AppText>
              <AppText weight="bold">
                ₹
                {(
                  rate?.totalAmount ?? safar?.price?.totalAmount
                )?.toLocaleString("en-IN")}{" "}
                incl. applicable GST
              </AppText>
            </View>
            {status === "loading" ? (
              <AppText>Checking your account…</AppText>
            ) : status === "authenticated" ? (
              <>
                <AppText weight="bold">Registered mobile number</AppText>
                <AppText>{user?.phone}</AppText>
                <Button
                  label={busy ? "Opening checkout…" : "Continue to checkout"}
                  disabled={busy}
                  onPress={() => void open()}
                />
              </>
            ) : (
              <>
                <AppText>
                  Use your mobile number for this purchase. An account will be
                  registered automatically if needed.
                </AppText>
                {!challenge ? (
                  <Input
                    label="Mobile number"
                    prefix="+91"
                    value={phone}
                    onChangeText={(v) => setPhone(nationalNumber(v))}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                ) : (
                  <>
                    <AppText>+91 {phone}</AppText>
                    <Input
                      label="OTP"
                      value={code}
                      onChangeText={(v) =>
                        setCode(v.replace(/\D/g, "").slice(0, 4))
                      }
                      keyboardType="number-pad"
                      maxLength={4}
                    />
                  </>
                )}
                <Button
                  disabled={busy}
                  label={
                    busy
                      ? "Please wait…"
                      : challenge
                        ? "Verify mobile number"
                        : "Send OTP"
                  }
                  onPress={() => void (challenge ? verify() : send())}
                />
                {!!challenge && (
                  <Button
                    variant="light"
                    label="Resend OTP"
                    disabled={busy}
                    onPress={() =>
                      Date.now() < resendAt
                        ? setMessage("Wait before requesting another OTP.")
                        : void send()
                    }
                  />
                )}
                {!!challenge && (
                  <Button
                    variant="light"
                    label="Change number"
                    disabled={busy}
                    onPress={() => {
                      setChallenge("");
                      setCode("");
                      setResendAt(0);
                      setMessage("");
                    }}
                  />
                )}
              </>
            )}
          </>
        )}
        {!!message && <AppText accessibilityRole="alert">{message}</AppText>}
      </ScrollView>
    </ScreenLayout>
  );
}
const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.paper,
    padding: spacing.lg,
    borderRadius: 16,
    gap: spacing.sm,
  },
});
