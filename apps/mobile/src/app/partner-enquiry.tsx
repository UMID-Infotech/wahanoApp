import { useCompany } from "../context/CompanyContext";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import ScreenLayout from "../components/layout/ScreenLayout";
import { useContentBottomPadding } from "../hooks/useContentBottomPadding";
import {
  enquiryError,
  initialEnquiry,
  submitPartnerEnquiry,
  type PartnerEnquiry,
} from "../api/partnerEnquiry";
import { useSession } from "../hooks/useSession";
import AppText from "../components/common/AppText";
import Button from "../components/common/Button";
import WahanoCard from "../components/common/WahanoCard";
import { colors } from "../theme/colors";
import { radius, spacing } from "../theme/spacing";

const fields = [
  ["name", "Full name", 100],
  ["phone", "Mobile number (10 digits)", 10],
  ["email", "Email address", 254],
  ["message", "Message", 1000],
] as const;

export default function PartnerEnquiryScreen() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const router = useRouter();
  const { user } = useSession();
  const paddingBottom = useContentBottomPadding();
  const [edits, setEdits] = useState<Partial<PartnerEnquiry>>({});
  const form = { ...initialEnquiry(user), ...edits };
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const locked = useRef(false);
  const close = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  async function submit() {
    if (locked.current) return;
    const problem = enquiryError(form);
    if (problem) {
      setError(problem);
      return;
    }
    Keyboard.dismiss();
    locked.current = true;
    setSending(true);
    setError("");
    try {
      await submitPartnerEnquiry(form);
      setSent(true);
    } catch {
      locked.current = false;
      setError(
        "We couldn’t confirm your enquiry. Check your connection and try again.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScreenLayout activeTab="home">
        <ScrollView
          style={styles.screen}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom }]}
        >
          <AppText
            size="xl"
            weight="bold"
            color={colors.heading}
            accessibilityRole="header"
          >
            Become a {brand} Partner
          </AppText>
          {sent ? (
            <WahanoCard backgroundColor={colors.paper} style={styles.form}>
              <AppText size="lg" weight="bold" accessibilityRole="alert">
                Enquiry received
              </AppText>
              <AppText>
                Thank you for your interest. The {brand} team will contact you
                using the details you shared.
              </AppText>
              <Button fullWidth label="Done" onPress={close} />
            </WahanoCard>
          ) : (
            <>
              <AppText>
                Share your details to discuss a partnership. All fields are
                required.
              </AppText>
              <WahanoCard backgroundColor={colors.paper} style={styles.form}>
                {fields.map(([key, label, maxLength]) => (
                  <View key={key} style={styles.field}>
                    <AppText weight="semibold">{label}</AppText>
                    <TextInput
                      accessibilityLabel={label}
                      style={[
                        styles.input,
                        key === "message" && styles.message,
                      ]}
                      autoCapitalize={
                        key === "name"
                          ? "words"
                          : key === "message"
                            ? "sentences"
                            : "none"
                      }
                      keyboardType={
                        key === "phone"
                          ? "phone-pad"
                          : key === "email"
                            ? "email-address"
                            : "default"
                      }
                      multiline={key === "message"}
                      editable={!sending}
                      value={form[key]}
                      maxLength={maxLength}
                      onChangeText={(text) => {
                        setError("");
                        setEdits((prev) => ({
                          ...prev,
                          [key]:
                            key === "phone" ? text.replace(/\D/g, "") : text,
                        }));
                      }}
                    />
                  </View>
                ))}
                {!!error && (
                  <AppText color={colors.danger} accessibilityRole="alert">
                    {error}
                  </AppText>
                )}
                <Button
                  fullWidth
                  label={sending ? "Sending…" : "Submit enquiry"}
                  onPress={submit}
                  disabled={sending}
                />
                <Button
                  fullWidth
                  label="Cancel"
                  variant="light"
                  onPress={close}
                  disabled={sending}
                />
              </WahanoCard>
            </>
          )}
        </ScrollView>
      </ScreenLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { padding: spacing.lg, gap: spacing.md },
  form: { gap: spacing.lg, padding: spacing.lg },
  field: { gap: spacing.xs },
  input: {
    color: colors.ink,
    borderColor: colors.copy[400],
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 48,
  },
  message: { minHeight: 100, textAlignVertical: "top" },
});
