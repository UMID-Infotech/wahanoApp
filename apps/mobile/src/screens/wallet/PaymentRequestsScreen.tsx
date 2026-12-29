import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { listBills, billRoute, money, when } from "../../api/paymentRequests";
import { useAccountData } from "../../hooks/useAccountData";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import ScreenLayout from "../../components/layout/ScreenLayout";
import AppText from "../../components/common/AppText";
import Button from "../../components/common/Button";
import { colors } from "../../theme/colors";

export default function PaymentRequestsScreen() {
  const { data, loading, status, error, refresh } = useAccountData(listBills);
  const [filter, setFilter] = useState("All");
  const router = useRouter();
  const paddingBottom = useContentBottomPadding();
  return (
    <ScreenLayout activeTab="menu">
      <FlatList
        data={(data ?? []).filter(
          (row) => filter === "All" || row.status === filter.toLowerCase(),
        )}
        refreshing={loading}
        onRefresh={refresh}
        keyExtractor={(row) => row._id}
        contentContainerStyle={{ padding: 18, gap: 14, paddingBottom }}
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <AppText
              accessibilityRole="header"
              size="xl"
              weight="bold"
              color={colors.heading}
            >
              Payment Requests
            </AppText>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {["All", "Pending", "Paid", "Failed", "Cancelled"].map((f) => (
                <Pressable
                  key={f}
                  accessibilityRole="button"
                  accessibilityState={{ selected: f === filter }}
                  onPress={() => setFilter(f)}
                  style={[
                    s.chip,
                    f === filter && { backgroundColor: colors.accent.yellow },
                  ]}
                >
                  <AppText size="sm" weight="semibold" color={colors.heading}>
                    {f}
                  </AppText>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          status === "loading" || loading ? (
            <ActivityIndicator />
          ) : status !== "authenticated" ? (
            <Button
              label="Log in to view requests"
              onPress={() => router.push("/login")}
            />
          ) : error ? (
            <View>
              <AppText color={colors.danger}>{error}</AppText>
              <Button label="Retry" onPress={refresh} />
            </View>
          ) : (
            <AppText>
              {filter === "All"
                ? "No payment requests yet."
                : "No " + filter.toLowerCase() + " requests."}
            </AppText>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            style={s.card}
            onPress={() => router.push(billRoute(item._id))}
          >
            <View style={s.row}>
              <AppText weight="bold" size="lg" color={colors.heading}>
                {money(item.amountPaise)}
              </AppText>
              <AppText
                style={{ textTransform: "capitalize" }}
                weight="bold"
                color={
                  item.status === "paid"
                    ? colors.link
                    : item.status === "failed"
                      ? colors.danger
                      : colors.heading
                }
              >
                {item.status}
              </AppText>
            </View>
            <AppText weight="semibold">
              {item.service?.name ?? "Service"}
            </AppText>
            <AppText>{item.purpose}</AppText>
            <AppText size="xs">{when(item.createdAt)}</AppText>
            <AppText weight="bold" color={colors.heading}>
              View request →
            </AppText>
          </Pressable>
        )}
      />
    </ScreenLayout>
  );
}
const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 18,
    backgroundColor: colors.lavender,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.copy[400],
    padding: 16,
    gap: 8,
    backgroundColor: colors.paper,
  },
});
