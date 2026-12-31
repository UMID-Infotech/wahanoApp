import { useState } from "react";
import { checkPayment } from "../../api/paymentRequests";
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  fetchPurchaseHistory,
  type PaymentRecord,
  type WalletData,
} from "../../api/accountHistoryApi";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { useWallet } from "../../context/WalletContext";
import { useAccountData } from "../../hooks/useAccountData";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { colors } from "../../theme/colors";

const money = (paise?: number | null) =>
  paise == null
    ? "—"
    : "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const date = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })
    : "—";
const label = (value: string) =>
  value === "attention"
    ? "Activation needs attention"
    : value === "free"
      ? "No payment due"
      : value === "synced"
        ? "Synced"
        : value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
function Badge({ status }: { status: string }) {
  const good = ["active", "successful", "free", "Available", "synced"].includes(
    status,
  );
  const bad = [
    "failed",
    "expired",
    "attention",
    "cancelled",
    "Expired",
  ].includes(status);
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: good ? "#E2F5E5" : bad ? "#FDE8E7" : colors.lavender,
        },
      ]}
    >
      <AppText
        size="xs"
        weight="semibold"
        color={good ? "#14672B" : bad ? colors.danger : colors.heading}
      >
        {label(status)}
      </AppText>
    </View>
  );
}
function Detail({ title, value }: { title: string; value?: ReactNode }) {
  return (
    <View style={styles.detail}>
      <AppText size="sm" color={colors.copy[700]}>
        {title}
      </AppText>
      <AppText
        selectable
        size="sm"
        weight="semibold"
        style={styles.detailValue}
      >
        {value ?? "—"}
      </AppText>
    </View>
  );
}
function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}
function Title({ children }: { children: ReactNode }) {
  return (
    <AppText size="lg" weight="bold" color={colors.heading}>
      {children}
    </AppText>
  );
}
function AccountPage({
  title,
  tab,
  state,
  children,
}: {
  title: string;
  tab: "menu" | "purchases";
  state: {
    status: string;
    loading: boolean;
    error?: string;
    refresh: () => Promise<void>;
    data?: unknown;
  };
  children: ReactNode;
}) {
  const router = useRouter();
  const paddingBottom = useContentBottomPadding();
  return (
    <ScreenLayout activeTab={tab}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom }]}
        refreshControl={
          <RefreshControl
            refreshing={state.loading && !!state.data}
            onRefresh={state.refresh}
          />
        }
      >
        <AppText size="xl" weight="bold" color={colors.heading}>
          {title}
        </AppText>
        {state.status === "guest" ? (
          <Card>
            <Title>Login to continue</Title>
            <AppText>Access the records linked to your driver account.</AppText>
            <Button
              label="Login"
              onPress={() => router.push("/login")}
              variant="dark"
              fullWidth
            />
          </Card>
        ) : state.status === "loading" || (state.loading && !state.data) ? (
          <ActivityIndicator color={colors.heading} />
        ) : state.error ? (
          <Card>
            <AppText>{state.error}</AppText>
            <Button label="Try again" onPress={() => void state.refresh()} />
          </Card>
        ) : (
          children
        )}
      </ScrollView>
    </ScreenLayout>
  );
}
function RecordHeader({ row }: { row: PaymentRecord }) {
  return (
    <>
      <View style={styles.row}>
        <AppText color={colors.heading} weight="bold" style={styles.flex}>
          {row.service}
        </AppText>
        <Badge status={row.status} />
      </View>
      <AppText weight="semibold">{row.plan}</AppText>
      <View style={styles.row}>
        <AppText size="lg" weight="bold" color={colors.heading}>
          {money(row.amountPaise)}
        </AppText>
        <AppText size="sm">{date(row.at)}</AppText>
      </View>
    </>
  );
}
export function MyPurchaseScreen() {
  const router = useRouter();
  const state = useAccountData(fetchPurchaseHistory);
  const purchases = state.data?.purchases ?? [];
  return (
    <AccountPage title="My Purchase" tab="purchases" state={state}>
      <View style={styles.hero}>
        <AppText color={colors.paper} weight="semibold">
          Your services
        </AppText>
        <AppText color={colors.paper} size="xl" weight="bold">
          {purchases.filter((p) => p.status === "active").length} active
        </AppText>
        <AppText color={colors.paper}>
          {purchases.length} purchase records
        </AppText>
        <Button
          label="Payment history"
          variant="light"
          onPress={() => router.push("/payment-history")}
        />
      </View>
      {!purchases.length && (
        <Card>
          <Title>No purchases yet</Title>
          <AppText>Explore services and choose a plan that suits you.</AppText>
          <Button
            label="Explore services"
            onPress={() => router.push("/services")}
            fullWidth
          />
        </Card>
      )}
      {purchases.map((p) => (
        <Card key={p.id}>
          <RecordHeader row={p} />
          <Detail title="Payment" value={label(p.paymentStatus)} />
          {p.reference && <Detail title="Application" value={p.reference} />}
          <Detail title="Activation date" value={date(p.startsAt)} />
          <Detail title="Valid until" value={date(p.endsAt)} />
          {p.providerStatus && (
            <Detail title="Lawyered status" value={label(p.providerStatus)} />
          )}
          {p.renewal && (
            <Button
              label="Renew plan"
              variant="dark"
              fullWidth
              onPress={() =>
                router.push({ pathname: "/checkout", params: p.renewal! })
              }
            />
          )}
        </Card>
      ))}
    </AccountPage>
  );
}
function PaymentCheck({
  orderId,
  refresh,
}: {
  orderId: string;
  refresh: () => Promise<void>;
}) {
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState("");
  async function check() {
    if (checking) return;
    setChecking(true);
    try {
      const result = await checkPayment(orderId);
      setNote(result.message);
      await refresh();
    } catch {
      setNote(
        "Unable to verify yet. Do not pay again if debited. Try checking later.",
      );
    } finally {
      setChecking(false);
    }
  }
  return (
    <View style={{ gap: 8 }}>
      <AppText size="sm">
        {note || "If money was debited, do not pay again."}
      </AppText>
      <Button
        variant="light"
        label={checking ? "Verifying…" : "Check Payment Status"}
        disabled={checking}
        onPress={() => void check()}
      />
    </View>
  );
}
export function PaymentHistoryScreen() {
  const state = useAccountData(fetchPurchaseHistory);
  const payments = state.data?.payments ?? [];
  return (
    <AccountPage title="Payment History" tab="menu" state={state}>
      {!payments.length && (
        <Card>
          <Title>No transactions yet</Title>
          <AppText>Your service payments will appear here.</AppText>
        </Card>
      )}
      {payments.map((p) => (
        <Card key={p.id}>
          <RecordHeader row={p} />
          <Detail title="Order ID" value={p.orderId} />
          <Detail title="Payment ID" value={p.paymentId} />
          <Detail title="Confirmed on" value={date(p.confirmedAt)} />
          {p.orderId?.startsWith("order_") &&
            [
              "pending",
              "cancelled",
              "dismissed",
              "failed",
              "unverified",
            ].includes(p.status) && (
              <PaymentCheck orderId={p.orderId} refresh={state.refresh} />
            )}
        </Card>
      ))}
    </AccountPage>
  );
}
export function WalletBalanceCard({ wallet: w }: { wallet: WalletData }) {
  const { available, locked, reserved, value, next } = w.account;
  const total = available + locked + reserved;
  return (
    <View style={styles.hero}>
      <AppText color={colors.paper}>Total wallet coins</AppText>
      <AppText color={colors.accent.yellow} size="xl" weight="bold">
        {total.toLocaleString("en-IN")} coins
      </AppText>
      <AppText color={colors.paper}>
        Total value: {money(total * w.rules.coinPaise)}
      </AppText>
      <View style={styles.walletBalances}>
        <View style={styles.walletBalance}>
          <AppText size="xs" color={colors.paper}>
            Available balance
          </AppText>
          <AppText color={colors.paper} weight="bold" size="lg">
            {money(value)}
          </AppText>
          <AppText size="sm" color={colors.paper}>
            {available} coins
          </AppText>
        </View>
        <View style={styles.walletBalance}>
          <AppText size="xs" color={colors.paper}>
            Locked balance
          </AppText>
          <AppText color={colors.paper} weight="bold" size="lg">
            {money(locked * w.rules.coinPaise)}
          </AppText>
          <AppText size="sm" color={colors.paper}>
            {locked} coins
          </AppText>
        </View>
      </View>
      {reserved > 0 && (
        <AppText size="sm" color={colors.paper}>
          Reserved: {reserved} coins
        </AppText>
      )}
      {locked > 0 && next && (
        <AppText size="sm" color={colors.paper}>
          Next unlock: {date(next)}
        </AppText>
      )}
    </View>
  );
}
export function WalletScreen() {
  const state = useWallet();
  const w = state.data;
  return (
    <AccountPage title="Wallet" tab="menu" state={state}>
      {w && (
        <>
          <WalletBalanceCard wallet={w} />
          <Card>
            <Title>Wallet summary</Title>
            <Detail title="Earned" value={w.account.earned} />
            <Detail title="Redeemed" value={w.account.redeemed} />
            <Detail title="Available" value={w.account.available} />
            <Detail title="Locked" value={w.account.locked} />
            <Detail title="Reserved" value={w.account.reserved} />
            <Detail title="Expired" value={w.account.expired} />
            <Detail title="Next unlock" value={date(w.account.next)} />
          </Card>
          <Card>
            <Title>Wallet rules</Title>
            <Detail
              title="Earn"
              value={w.rules.coins + " coins per " + money(w.rules.spendPaise)}
            />
            <Detail title="Coin value" value={money(w.rules.coinPaise)} />
            <Detail
              title="Unlock after"
              value={w.rules.unlockMonths + " months"}
            />
            <Detail
              title="Expiry rule"
              value={
                w.rules.expiryMonths
                  ? w.rules.expiryMonths + " months"
                  : "No expiry"
              }
            />
            <Detail title="Minimum coins to redeem" value={w.rules.minCoins} />
            <Detail title="Max redemption" value={w.rules.maxPercent + "%"} />
            <Detail
              title="Auto redeem"
              value={w.rules.autoRedeem ? "Enabled" : "Disabled"}
            />
          </Card>
          <Title>Coin validity</Title>
          {!w.batches.length && <AppText>No coin batches yet.</AppText>}
          {w.batches.map((b) => (
            <Card key={b.id}>
              <View style={styles.row}>
                <AppText weight="bold" style={styles.flex}>
                  {b.remaining} / {b.issued} coins
                </AppText>
                <Badge status={b.status} />
              </View>
              {b.service && <AppText>{b.service}</AppText>}
              <Detail title="Unlocks on" value={date(b.unlockAt)} />
              <Detail
                title="Expires on"
                value={b.expiresAt ? date(b.expiresAt) : "No expiry"}
              />
            </Card>
          ))}
          <Title>Wallet history</Title>
          {!w.entries.length && <AppText>No wallet transactions yet.</AppText>}
          {w.entries.map((e) => (
            <Card key={e.id}>
              <View style={styles.row}>
                <AppText weight="bold" style={styles.flex}>
                  {e.kind === "credit" ? "+" : "−"}
                  {e.coins} coins
                </AppText>
                <Badge status={e.status} />
              </View>
              <AppText>
                {e.service ??
                  (e.kind === "credit" ? "Coins earned" : "Coins redeemed")}
              </AppText>
              <Detail title="Value" value={money(e.value)} />
              <Detail title="Date" value={date(e.at)} />
              {e.purchase && <Detail title="Purchase" value={e.purchase} />}
            </Card>
          ))}
        </>
      )}
    </AccountPage>
  );
}
const styles = StyleSheet.create({
  content: { padding: 16, gap: 14, backgroundColor: "#F6F7FB", flexGrow: 1 },
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: colors.paper,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.lavender,
  },
  hero: {
    padding: 20,
    borderRadius: 20,
    gap: 10,
    backgroundColor: colors.heading,
  },
  walletBalances: {
    flexDirection: "row",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.3)",
    paddingTop: 14,
  },
  walletBalance: { flex: 1, gap: 4 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  flex: { flex: 1 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    maxWidth: "53%",
  },
  detail: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    alignItems: "flex-start",
  },
  detailValue: { flex: 1, textAlign: "right" },
});
