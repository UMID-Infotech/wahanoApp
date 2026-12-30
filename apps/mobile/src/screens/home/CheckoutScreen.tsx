import { checkPayment } from "../../api/paymentRequests";
import { useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { WEB_BASE_URL } from "../../config/environment";
import { ApiError, apiRequest } from "../../api/apiClient";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import ScreenLayout from "../../components/layout/ScreenLayout";
import AppIcon from "../../components/common/AppIcon";
import PaymentConsent from "../../components/payments/PaymentConsent";
import { usePaymentConsent } from "../../hooks/usePaymentConsent";
import RazorpayModal from "../../components/payments/RazorpayModal";
import type { GatewayEvent } from "../../components/payments/gatewayBridge";
import {
  beginPurchase,
  previewPurchase,
  saveCheckoutContact,
  validQuote,
  verifyPurchase,
  type DriverDetails,
  type PaymentAttempt,
  type PriceQuote,
  type PurchaseInput,
  type PaymentProof,
  type Receipt,
} from "../../api/checkoutApi";
import type { SessionUser } from "../../types/Driver";
import {
  nationalNumber,
  PHONE_PATTERN,
  OTP_PATTERN,
} from "../../constants/loginConstants";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useServiceDetails } from "../../hooks/useServiceDetails";
import { useWallet } from "../../context/WalletContext";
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
    service?.combo || service?.code === "SAFAR_SURAKSHA"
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
  const bottom = useSafeAreaInsets().bottom + 24;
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
      setMessage("");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to verify OTP.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <ScreenLayout activeTab={null}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: bottom }]}
        >
          <AppText size="xl" weight="bold" color={colors.heading}>
            Checkout
          </AppText>
          {catalogueStatus === "loading" ? (
            <AppText>Loading plan…</AppText>
          ) : catalogueStatus === "error" ? (
            <Button label="Retry loading plan" onPress={retry} />
          ) : !available ? (
            <AppText>This plan is unavailable for purchase.</AppText>
          ) : (
            <>
              <View style={styles.hero}>
                <View style={styles.inline}>
                  <View style={styles.heroIcon}>
                    <AppIcon
                      name="shield-checkmark"
                      size={25}
                      color={colors.heading}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <AppText color={colors.paper} weight="bold" size="lg">
                      {service.name}
                    </AppText>
                    <AppText color={colors.paper} size="sm">
                      {rate?.name ??
                        pickLocalized(safar?.name, DEFAULT_CONTENT_LOCALE)}
                    </AppText>
                  </View>
                </View>
                <View style={styles.heroBottom}>
                  <View>
                    <AppText color={colors.paper} size="xs">
                      Plan validity
                    </AppText>
                    <AppText color={colors.paper} weight="bold">
                      {rate?.validityDays ?? safar?.validityDays} days
                    </AppText>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <AppText color={colors.paper} size="xs">
                      Price incl. GST
                    </AppText>
                    <AppText
                      size="xl"
                      weight="bold"
                      color={colors.accent.yellow}
                    >
                      ₹
                      {(
                        rate?.totalAmount ?? safar?.price?.totalAmount
                      )?.toLocaleString("en-IN")}
                    </AppText>
                  </View>
                </View>
              </View>
              {status === "loading" ? (
                <AppText>Checking your account…</AppText>
              ) : status === "authenticated" ? (
                user ? (
                  <PurchaseForm
                    key={user.id + ":" + plan}
                    user={user}
                    combo={service.combo}
                    kind={
                      service.code === "REVIEW_RATING" ||
                      (service.combo && !service.combo.safar)
                        ? "review"
                        : "safar"
                    }
                    planId={rate?.id ?? safar?._id ?? ""}
                    planName={
                      rate?.name ??
                      pickLocalized(safar?.name, DEFAULT_CONTENT_LOCALE)
                    }
                  />
                ) : (
                  <AppText>Checking account…</AppText>
                )
              ) : (
                <View style={styles.card}>
                  <AppText weight="bold" size="lg">
                    Mobile verification
                  </AppText>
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
                </View>
              )}
            </>
          )}
          {!!message && <AppText accessibilityRole="alert">{message}</AppText>}
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenLayout>
  );
}

const money = (paise: number) =>
  "₹" +
  (paise / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
function Field({
  label,
  value,
  edit,
  keyboard = "default",
  editable = true,
}: {
  label: string;
  value: string;
  edit: (s: string) => void;
  keyboard?: "default" | "email-address";
  editable?: boolean;
}) {
  return (
    <View style={{ gap: 5 }}>
      <AppText size="sm" weight="semibold">
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={edit}
        keyboardType={keyboard}
        autoCapitalize={keyboard === "email-address" ? "none" : "words"}
        editable={editable}
        style={[
          styles.input,
          !editable && { backgroundColor: colors.lavender },
        ]}
      />
    </View>
  );
}
function PriceRow({
  label,
  amount,
  reduction = false,
}: {
  label: string;
  amount: number;
  reduction?: boolean;
}) {
  return (
    <View style={styles.priceRow}>
      <AppText color={colors.copy[700]}>{label}</AppText>
      <AppText
        weight="semibold"
        color={reduction && amount ? colors.link : colors.ink}
      >
        {reduction && amount ? "−" : ""}
        {money(amount)}
      </AppText>
    </View>
  );
}
function PurchaseForm({
  combo,
  user,
  kind,
  planId,
  planName,
}: {
  user: SessionUser;

  combo?: { safar: boolean; includes: string[] };
  kind: "safar" | "review";
  planId: string;
  planName: string;
}) {
  const router = useRouter();
  const consent = usePaymentConsent(
    kind === "safar" ? "SAFAR_SURAKSHA" : "REVIEW_RATING",
  );
  const names = user.name === "Driver" ? [] : user.name.trim().split(/\s+/);
  const [driver, setDriver] = useState<DriverDetails>({
    firstName: names[0] || "",
    lastName: names.slice(1).join(" "),
    phone: (user.phone ?? "").replace(/\D/g, "").slice(-10),
    email: user.email?.endsWith("@driver.invalid") ? "" : (user.email ?? ""),
    businessName: user.name === "Driver" ? "" : user.name,
    businessType: "individual",
  });
  const [coupon, setCoupon] = useState("");
  const [quoted, setQuoted] = useState<{
    input: PurchaseInput;
    quote: PriceQuote;
  }>();
  const [attempt, setAttempt] = useState<PaymentAttempt>();
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [proof, setProof] = useState<PaymentProof>();
  const [receipt, setReceipt] = useState<Receipt>();
  const { refresh: refreshWallet } = useWallet();
  useEffect(() => {
    if (receipt) void refreshWallet();
  }, [receipt, refreshWallet]);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [message, setMessage] = useState("");
  const [unknown, setUnknown] = useState(false);
  const [failedAttempt, setFailedAttempt] = useState(false);
  const formLocked = busy || !!attempt || !!proof || !!receipt || unknown;
  const run = async (work: () => Promise<void>) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setMessage("");
    try {
      await work();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Unable to complete checkout.",
      );
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  const edit = (
    field: keyof Omit<DriverDetails, "phone" | "businessType">,
    value: string,
  ) => {
    if (formLocked) return;
    setDriver((d) => ({ ...d, [field]: value }));
    setQuoted(undefined);
    setMessage("");
  };
  const editCoupon = (value: string) => {
    if (formLocked) return;
    setCoupon(
      value
        .toUpperCase()
        .replace(/[^A-Z0-9_-]/g, "")
        .slice(0, 30),
    );
    setQuoted(undefined);
    setMessage("");
  };
  async function preview() {
    await run(async () => {
      if (!planId) throw new Error("Plan no longer available.");
      let input: PurchaseInput;
      if (kind === "safar") {
        const d = {
          ...driver,
          firstName: driver.firstName.trim(),
          lastName: driver.lastName.trim(),
          email: driver.email.trim().toLowerCase(),
          businessName: driver.businessName.trim(),
        };
        if (
          !d.firstName ||
          !d.lastName ||
          d.firstName.length > 50 ||
          d.lastName.length > 50 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) ||
          d.email.length > 254 ||
          d.businessName.length < 2 ||
          d.businessName.length > 100 ||
          !PHONE_PATTERN.test(d.phone)
        )
          throw new Error("Complete the required driver details.");
        await saveCheckoutContact(d);
        input = { kind, planId, driver: d, coupon };
      } else input = { kind, planId, coupon };
      const quote = await previewPurchase(input);
      if (!validQuote(quote))
        throw new Error("Payment summary unavailable. Refresh and try again.");
      setQuoted({ input, quote });
    });
  }
  async function pay() {
    if (!quoted || attempt || proof || receipt || unknown || !consent.checked)
      return;
    await run(async () => {
      const termsAcceptance = await consent.requireCurrent();
      if (
        quoted.quote.total > 0 &&
        !__DEV__ &&
        !WEB_BASE_URL.startsWith("https://")
      )
        throw new Error("Secure payment origin is not configured.");
      try {
        const result = await beginPurchase(
          quoted.input,
          quoted.quote,
          termsAcceptance,
        );
        if ("receipt" in result) setReceipt(result.receipt);
        else {
          setAttempt(result.attempt);
          setGatewayOpen(true);
        }
      } catch (e) {
        // Terms rejection happens before order creation. Keep the quote available for re-acceptance.
        if (e instanceof ApiError && e.status === 412) {
          void consent.refresh();
          throw e;
        }
        // A free purchase or gateway-order response can be lost after backend commit.
        if (
          quoted.quote.total > 0 &&
          e instanceof ApiError &&
          (e.status === 400 || e.status === 403 || e.status === 503)
        )
          setQuoted(undefined);
        else setUnknown(true);
        throw e;
      }
    });
  }
  async function confirm(a: PaymentAttempt, p: PaymentProof) {
    setProof(p);
    setGatewayOpen(false);
    await run(async () => {
      try {
        setReceipt(await verifyPurchase(a, p));
        setProof(undefined);
        setAttempt(undefined);
      } catch (e) {
        throw new Error(
          "Payment confirmation pending. Do not pay again. " +
            (e instanceof Error ? e.message : ""),
        );
      }
    });
  }
  async function result(event: GatewayEvent) {
    const active = attempt;
    if (!active) return;
    setGatewayOpen(false);
    if (event.type === "success") {
      await confirm(active, event.proof);
      return;
    }
    await checkOriginal(active);
  }
  async function checkOriginal(active: PaymentAttempt) {
    setGatewayOpen(false);
    setFailedAttempt(true);
    await run(async () => {
      setMessage("Verifying your payment. Do not pay again.");
      try {
        const result = await checkPayment(active.order.orderId);
        if (result.status === "open" && !proof) setFailedAttempt(false);
        if (result.status === "confirmed") {
          setReceipt({ providerPending: active.input.kind === "safar" });
          setAttempt(undefined);
          setProof(undefined);
        } else if (result.status === "failed") {
          setQuoted(undefined);
          setAttempt(undefined);
          setProof(undefined);
          setFailedAttempt(false);
        }
        setMessage(result.message);
      } catch {
        setMessage(
          "Payment confirmation pending. Do not pay again. You can close this screen and check Payment History later.",
        );
      }
    });
  }
  const prefill = {
    name:
      kind === "safar" ? driver.firstName + " " + driver.lastName : user.name,
    email:
      kind === "safar"
        ? driver.email
        : user.email?.endsWith("@driver.invalid")
          ? ""
          : (user.email ?? ""),
    contact: "+91" + driver.phone,
  };
  if (receipt)
    return (
      <View
        style={[
          styles.card,
          { alignItems: "center", paddingVertical: 28, gap: 14 },
        ]}
      >
        <View style={styles.successIcon}>
          <AppIcon name="checkmark-circle" size={48} color={colors.link} />
        </View>
        <AppText
          size="xl"
          weight="bold"
          color={colors.heading}
          style={{ textAlign: "center" }}
        >
          Purchase confirmed
        </AppText>
        <AppText style={{ textAlign: "center" }}>{planName}</AppText>
        {receipt.reference && (
          <AppText size="sm">Reference: {receipt.reference}</AppText>
        )}
        <AppText size="sm" style={{ textAlign: "center" }}>
          {receipt.providerPending
            ? "Your purchase is confirmed. Safar Suraksha provider activation is processed separately."
            : "Your subscription has been saved successfully."}
        </AppText>
        <Button
          fullWidth
          label="View my purchases"
          onPress={() => router.replace("/my-purchase")}
        />
      </View>
    );
  return (
    <>
      <View style={styles.card}>
        <View style={styles.inline}>
          <AppIcon name="person-circle" size={26} color={colors.heading} />
          <AppText size="lg" weight="bold" color={colors.heading}>
            Driver details
          </AppText>
        </View>
        <View style={styles.verified}>
          <AppText weight="semibold">+91 {driver.phone}</AppText>
          <AppText color={colors.link} size="sm" weight="semibold">
            Verified
          </AppText>
        </View>
        {kind === "safar" && (
          <>
            <Field
              label="First name"
              value={driver.firstName}
              edit={(v) => edit("firstName", v)}
              editable={!formLocked}
            />
            <Field
              label="Last name"
              value={driver.lastName}
              edit={(v) => edit("lastName", v)}
              editable={!formLocked}
            />
            <Field
              label="Email address"
              value={driver.email}
              edit={(v) => edit("email", v)}
              keyboard="email-address"
              editable={!formLocked}
            />
            <Field
              label="Business name"
              value={driver.businessName}
              edit={(v) => edit("businessName", v)}
              editable={!formLocked}
            />
          </>
        )}
      </View>
      {combo ? (
        <View style={styles.card}>
          <AppText weight="bold">Included services</AppText>
          {combo.includes.map((name, i) => (
            <AppText key={i}>{name}</AppText>
          ))}
          <AppText>Coupon &amp; referral</AppText>
          <TextInput
            value={coupon}
            onChangeText={editCoupon}
            editable={!busy}
            autoCapitalize="characters"
            placeholder="Enter code (optional)"
            placeholderTextColor={colors.copy[400]}
            style={styles.input}
            accessibilityLabel="Combo coupon code"
          />
          <AppText>
            Check the final amount on the next screen before paying.
          </AppText>
          <Button
            label="Continue to payment"
            disabled={busy}
            onPress={() =>
              void run(async () => {
                const { billRoute, startCombo } =
                  await import("../../api/paymentRequests");
                const { id } = await startCombo(
                  planId,
                  combo.safar ? driver : undefined,
                  coupon,
                );
                router.replace(billRoute(id));
              })
            }
          />
          {!!message && (
            <AppText accessibilityRole="alert" color={colors.danger}>
              {message}
            </AppText>
          )}
        </View>
      ) : (
        <>
          <View style={styles.card}>
            <View style={styles.inline}>
              <AppIcon
                name="pricetag-outline"
                color={colors.heading}
                size={23}
              />
              <AppText size="lg" weight="bold" color={colors.heading}>
                Coupon & referral
              </AppText>
            </View>
            <View style={styles.inline}>
              <TextInput
                value={coupon}
                onChangeText={editCoupon}
                editable={!formLocked}
                autoCapitalize="characters"
                placeholder="Enter code (optional)"
                placeholderTextColor={colors.copy[400]}
                style={[styles.input, { flex: 1 }]}
                accessibilityLabel="Coupon code"
              />
              <Button
                label="Apply"
                disabled={!coupon || formLocked}
                variant="dark"
                onPress={() => void preview()}
              />
            </View>
            {quoted && !!coupon && (
              <AppText
                size="sm"
                color={
                  quoted.quote.couponApplied ? colors.link : colors.copy[700]
                }
              >
                {quoted.quote.couponApplied
                  ? "Coupon applied"
                  : quoted.quote.referralRecorded
                    ? "Referral applied. Your existing discount is retained."
                    : "No additional coupon discount applied"}
              </AppText>
            )}
          </View>
          <View style={styles.card}>
            <View style={styles.inline}>
              <AppIcon
                name="receipt-outline"
                color={colors.heading}
                size={23}
              />
              <AppText size="lg" weight="bold" color={colors.heading}>
                Price summary
              </AppText>
            </View>
            {quoted ? (
              <>
                <PriceRow label="Plan price" amount={quoted.quote.subtotal} />
                <PriceRow
                  label="Discount"
                  amount={quoted.quote.discount}
                  reduction
                />
                <PriceRow
                  label="Wallet benefit"
                  amount={quoted.quote.wallet}
                  reduction
                />
                <PriceRow label="GST" amount={quoted.quote.gst} />
                <View style={[styles.priceRow, styles.total]}>
                  <AppText weight="bold" color={colors.heading}>
                    Total payable
                  </AppText>
                  <AppText size="xl" weight="bold" color={colors.heading}>
                    {money(quoted.quote.total)}
                  </AppText>
                </View>
              </>
            ) : (
              <AppText size="sm" color={colors.copy[700]}>
                Review your final amount, including eligible discounts, wallet
                benefit and GST.
              </AppText>
            )}
            {quoted && !proof && !receipt && !unknown && !failedAttempt && (
              <PaymentConsent
                consent={consent}
                disabled={busy || gatewayOpen}
              />
            )}
            {attempt && !gatewayOpen && (
              <>
                <Button
                  fullWidth
                  label={busy ? "Checking…" : "Check Payment Status"}
                  disabled={busy}
                  onPress={() => void checkOriginal(attempt)}
                />
                <Button
                  variant="light"
                  label="Payment History"
                  onPress={() => router.push("/payment-history")}
                />
              </>
            )}
            {proof && attempt ? (
              <Button
                fullWidth
                label={
                  busy ? "Verifying payment…" : "Retry payment confirmation"
                }
                disabled={busy}
                onPress={() => void confirm(attempt, proof)}
              />
            ) : attempt ? (
              <>
                <AppText size="sm">
                  Order reference: {attempt.order.orderId}
                </AppText>
                <AppText size="sm" color={colors.danger}>
                  If money was debited, do not pay again.
                </AppText>
                {!failedAttempt && (
                  <Button
                    fullWidth
                    label="Return to same Razorpay order"
                    disabled={busy || !consent.checked}
                    onPress={() => {
                      if (!consent.checked) return;
                      void run(async () => {
                        await consent.requireCurrent();
                        setGatewayOpen(true);
                      });
                    }}
                  />
                )}
              </>
            ) : unknown ? (
              <AppText color={colors.danger} size="sm" weight="semibold">
                Order confirmation is uncertain. Do not start another purchase
                before checking your payment with support.
              </AppText>
            ) : (
              <Button
                fullWidth
                label={
                  busy
                    ? "Please wait…"
                    : quoted
                      ? quoted.quote.total
                        ? "Pay " + money(quoted.quote.total)
                        : "Confirm purchase"
                      : "Review total"
                }
                disabled={busy || (!!quoted && !consent.checked)}
                onPress={() => void (quoted ? pay() : preview())}
              />
            )}
            <View style={[styles.inline, { justifyContent: "center" }]}>
              <AppIcon
                name="lock-closed-outline"
                color={colors.link}
                size={16}
              />
              <AppText size="xs" color={colors.copy[700]}>
                Secure payment via Razorpay
              </AppText>
            </View>
            {!!message && (
              <AppText
                accessibilityRole="alert"
                size="sm"
                color={colors.danger}
              >
                {message}
              </AppText>
            )}
          </View>
        </>
      )}
      {gatewayOpen && attempt && (
        <RazorpayModal
          key={attempt.order.orderId}
          order={attempt.order}
          description={planName}
          prefill={prefill}
          onResult={(e) => void result(e)}
          onInterrupted={() => {
            void checkOriginal(attempt);
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, backgroundColor: "#F6F7FB" },
  card: {
    backgroundColor: colors.paper,
    padding: spacing.lg,
    borderRadius: 18,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: "#E8EAF2",
  },
  hero: {
    backgroundColor: colors.heading,
    padding: spacing.lg,
    borderRadius: 20,
    gap: spacing.lg,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent.yellow,
  },
  heroBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#FFFFFF40",
    paddingTop: 16,
    gap: 8,
  },
  inline: { flexDirection: "row", alignItems: "center", gap: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#D9DDE9",
    borderRadius: 10,
    minHeight: 47,
    paddingHorizontal: 12,
    color: colors.ink,
    backgroundColor: colors.paper,
  },
  verified: {
    backgroundColor: colors.lavender,
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  total: { borderTopWidth: 1, borderTopColor: "#E5E8F0", paddingTop: 14 },
  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#E8F6EE",
    alignItems: "center",
    justifyContent: "center",
  },
});
