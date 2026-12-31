import { checkPayment, retryCombo } from "../../api/paymentRequests";
import { useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  listBills,
  money,
  when,
  openBill,
  payable,
  reconcileBill,
  type Bill,
  type Result,
} from "../../api/paymentRequests";
import type { GatewayOrder } from "../../api/checkoutApi";
import type { GatewayEvent } from "../../components/payments/gatewayBridge";
import PaymentConsent from "../../components/payments/PaymentConsent";
import { usePaymentConsent } from "../../hooks/usePaymentConsent";
import RazorpayModal from "../../components/payments/RazorpayModal";
import { useSession } from "../../hooks/useSession";
import { useAccountData } from "../../hooks/useAccountData";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useInbox } from "../../context/InboxContext";
import ScreenLayout from "../../components/layout/ScreenLayout";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import { colors } from "../../theme/colors";
import type { SessionUser } from "../../types/Driver";

export default function PaymentRequestDetailsScreen() {
  const { user, status } = useSession();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <ScreenLayout activeTab="menu">
      {status === "loading" ? (
        <ActivityIndicator />
      ) : status !== "authenticated" || !user ? (
        <Button
          label="Log in to view request"
          onPress={() => router.push("/login")}
        />
      ) : (
        <Details key={user.id + ":" + id} user={user} id={id} />
      )}
    </ScreenLayout>
  );
}
function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ gap: 4 }}>
      <AppText size="xs" color={colors.copy[700]}>
        {label}
      </AppText>
      <AppText selectable weight="semibold">
        {value}
      </AppText>
    </View>
  );
}
function Details({ user, id }: { user: SessionUser; id: string }) {
  const router = useRouter();
  const paddingBottom = useContentBottomPadding();
  const inbox = useInbox();
  const { data, error, loading, refresh } = useAccountData(listBills);
  const bill = data?.find((r) => r._id === id && r.driver === user.id);
  const consent = usePaymentConsent(bill?.service?._id);
  const [order, setOrder] = useState<GatewayOrder>();
  const [pending, setPending] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const lock = useRef(false);
  const paid = confirmed || bill?.status === "paid";
  async function begin(row: Bill) {
    if (
      lock.current ||
      order ||
      pending ||
      paid ||
      loading ||
      !payable(row) ||
      !consent.checked
    )
      return;
    lock.current = true;
    setBusy(true);
    setMessage("");
    try {
      const termsAcceptance = await consent.requireCurrent();
      setOrder(await openBill(row, termsAcceptance));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to open payment.");
      await refresh();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function verify(result: Result) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setPending(result);
    setMessage("Checking payment…");
    try {
      const state = await reconcileBill(id, result);
      setConfirmed(state === "paid");
      setPending(undefined);
      setMessage(
        state === "paid"
          ? "Payment received."
          : "Payment failed. You can retry this request.",
      );
      void inbox.refresh();
    } catch {
      setMessage(
        "Payment not confirmed. Retry verification before making another payment.",
      );
    } finally {
      await refresh();
      lock.current = false;
      setBusy(false);
    }
  }
  const [interrupted, setInterrupted] = useState("");
  const reference =
    interrupted || bill?.history?.find((h) => h.orderId)?.orderId;
  async function check(id: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage("Checking payment. Do not pay again.");
    try {
      const result = await checkPayment(id);
      if (result.status === "confirmed") {
        setConfirmed(true);
        setPending(undefined);
      }
      if (
        result.status === "open" ||
        result.status === "failed" ||
        result.status === "confirmed"
      )
        setInterrupted("");
      setMessage(result.message);
    } catch {
      setMessage(
        "Verification pending. Do not pay again. Check Payment History later.",
      );
    } finally {
      await refresh();
      lock.current = false;
      setBusy(false);
    }
  }
  function finish(e: GatewayEvent) {
    setOrder(undefined);
    if (e.type === "success") void verify(e);
    else if (order) {
      setInterrupted(order.orderId);
      void check(order.orderId);
    }
  }
  return (
    <ScrollView
      contentContainerStyle={{ padding: 18, gap: 16, paddingBottom }}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={refresh}
          enabled={!busy && !order}
        />
      }
    >
      <AppText
        accessibilityRole="header"
        size="xl"
        weight="bold"
        color={colors.heading}
      >
        Payment Request
      </AppText>
      {message ? (
        <AppText
          accessibilityLiveRegion="polite"
          weight="semibold"
          color={paid ? colors.link : colors.heading}
        >
          {paid && !bill?.comboPending?.length ? "Payment received." : message}
        </AppText>
      ) : null}
      {error ? (
        <View>
          <AppText color={colors.danger}>{error}</AppText>
          <Button label="Refresh" onPress={refresh} />
        </View>
      ) : null}
      {!data && loading ? <ActivityIndicator /> : null}
      {data && !bill ? (
        <AppText>This request is unavailable for your account.</AppText>
      ) : null}
      {bill && (
        <>
          <View style={s.hero}>
            <AppText weight="bold" color={colors.accent.yellow}>
              {paid ? "PAID" : bill.status.toUpperCase()}
            </AppText>
            <AppText
              weight="bold"
              size="xl"
              color={colors.paper}
              style={{ fontSize: 32 }}
            >
              {money(bill.amountPaise)}
            </AppText>
            <AppText size="sm" color={colors.paper}>
              Inclusive of GST
            </AppText>
          </View>
          <View style={s.card}>
            <Field
              label="Service"
              value={bill.service?.name ?? "Service unavailable"}
            />
            <Field label="Purpose" value={bill.purpose} />
            {bill.instructions ? (
              <Field label="Instructions" value={bill.instructions} />
            ) : null}
            {paid && !!bill.comboPending?.length && (
              <>
                <AppText>
                  Payment received. Some services are awaiting activation.
                </AppText>
                <Button
                  disabled={busy}
                  label="Retry activation"
                  onPress={async () => {
                    if (busy) return;
                    setBusy(true);
                    try {
                      const result = await retryCombo(bill._id);
                      setMessage(
                        result.pending.length
                          ? "Activation still pending. Please check again later."
                          : "Activation complete.",
                      );
                      await refresh();
                    } catch {
                      setMessage(
                        "Unable to check activation. Try again later.",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </>
            )}
            <Field label="Request ID" value={bill._id} />
            <Field label="Requested on" value={when(bill.createdAt)} />
            <Field label="Driver" value={user.name} />
            <Field label="Mobile number" value={user.phone ?? "Unavailable"} />
          </View>
          {bill.history?.length ? (
            <View style={s.card}>
              <AppText weight="bold" color={colors.heading}>
                Request history
              </AppText>
              {bill.history.map((h, i) => (
                <View key={i} style={s.event}>
                  <AppText
                    weight="semibold"
                    style={{ textTransform: "capitalize" }}
                  >
                    {h.status}
                  </AppText>
                  <AppText size="sm">{when(h.at)}</AppText>
                  {h.orderId ? (
                    <AppText selectable size="sm">
                      Order · {h.orderId}
                    </AppText>
                  ) : null}
                  {h.paymentId ? (
                    <AppText selectable size="sm">
                      Payment · {h.paymentId}
                    </AppText>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}
          {!paid && reference && !order && (
            <Button
              label="Check Payment Status"
              disabled={busy || loading}
              onPress={() => void check(reference)}
            />
          )}
          {!paid && payable(bill) && !interrupted && (
            <>
              <AppText size="sm">
                Wallet coins cannot be used for this request. If already
                debited, check payment status before retrying.
              </AppText>
              {!pending && !order && (
                <PaymentConsent consent={consent} disabled={busy || loading} />
              )}
              {pending ? (
                <Button
                  label={busy ? "Verifying…" : "Retry verification"}
                  disabled={busy || loading}
                  onPress={() => void verify(pending)}
                />
              ) : (
                <Button
                  label={
                    busy
                      ? "Opening checkout…"
                      : (bill.status === "failed"
                          ? "Retry payment · "
                          : "Pay Now · ") + money(bill.amountPaise)
                  }
                  disabled={
                    busy ||
                    loading ||
                    !!order ||
                    !bill.service ||
                    !consent.checked
                  }
                  onPress={() => void begin(bill)}
                />
              )}
            </>
          )}
          <Button
            variant="light"
            label="Payment History"
            onPress={() => router.push("/payment-history")}
          />
          {order && !paid && payable(bill) ? (
            <RazorpayModal
              order={order}
              description={bill.purpose}
              prefill={{
                name: user.name,
                contact: user.phone ?? "",
                email: user.email ?? "",
              }}
              onResult={finish}
              onInterrupted={() => finish({ type: "unavailable" })}
            />
          ) : null}
        </>
      )}
      <Button
        variant="light"
        label="All payment requests"
        onPress={() => router.navigate("/payment-requests")}
      />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.heading,
    borderRadius: 20,
    padding: 22,
    gap: 7,
  },
  card: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.copy[400],
    gap: 16,
  },
  event: {
    borderLeftWidth: 3,
    borderLeftColor: colors.accent.yellow,
    paddingLeft: 12,
    gap: 4,
  },
});
