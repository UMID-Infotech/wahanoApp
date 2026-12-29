import { useMemo, useRef } from "react";
import {
  Alert,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import AppText from "../common/AppText";
import AppIcon from "../common/AppIcon";
import { colors } from "../../theme/colors";
import { WEB_BASE_URL } from "../../config/environment";
import type { GatewayOrder } from "../../api/checkoutApi";
import {
  gatewayHtml,
  readGatewayEvent,
  paymentAppUrl,
  type GatewayEvent,
} from "./gatewayBridge";

export default function RazorpayModal({
  order,
  description,
  prefill,
  onResult,
  onInterrupted,
}: {
  order: GatewayOrder;
  description: string;
  prefill: { name: string; email: string; contact: string };
  onResult: (e: GatewayEvent) => void;
  onInterrupted: () => void;
}) {
  const terminal = useRef(false);
  const source = useMemo(
    () => ({
      html: gatewayHtml(order, description, prefill, colors.heading),
      baseUrl: WEB_BASE_URL + "/",
    }),
    [order, description, prefill.name, prefill.email, prefill.contact],
  );
  const finish = (e: GatewayEvent) => {
    if (terminal.current) return;
    terminal.current = true;
    onResult(e);
  };
  const interrupt = () => {
    Alert.alert(
      "Leave payment?",
      "If money was debited, do not pay again. Check this order with support.",
      [
        { text: "Continue payment", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            if (!terminal.current) {
              terminal.current = true;
              onInterrupted();
            }
          },
        },
      ],
    );
  };
  return (
    <Modal visible animationType="slide" onRequestClose={interrupt}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <AppIcon name="lock-closed" color={colors.paper} size={20} />
          <AppText color={colors.paper} weight="bold" style={{ flex: 1 }}>
            Secure payment
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close payment"
            hitSlop={12}
            onPress={interrupt}
          >
            <AppIcon name="close" color={colors.paper} size={24} />
          </Pressable>
        </View>
        <WebView
          source={source}
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled={false}
          thirdPartyCookiesEnabled
          setSupportMultipleWindows={false}
          mixedContentMode="never"
          onMessage={(e) => {
            const result = readGatewayEvent(e.nativeEvent.data, order.orderId);
            if (result) finish(result);
          }}
          onError={() => {
            if (!terminal.current) {
              terminal.current = true;
              onInterrupted();
            }
          }}
          onShouldStartLoadWithRequest={({ url }) => {
            // Bank authentication stays in the view. Only recognised UPI payment links may open another app.
            if (
              url === "about:blank" ||
              url === WEB_BASE_URL + "/" ||
              /^https:\/\//i.test(url)
            )
              return true;
            const external = paymentAppUrl(url);
            if (external) {
              void Linking.openURL(external).catch(() =>
                Alert.alert(
                  "Payment app unavailable",
                  "Choose another method in Razorpay.",
                ),
              );
            }
            return false;
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  header: {
    backgroundColor: colors.heading,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
  },
});
