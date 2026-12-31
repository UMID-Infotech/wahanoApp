import { SAFAR_LOGIN_URL } from "../../config/environment";
import { useCompany } from "../../context/CompanyContext";
import type { ComponentProps } from "react";
import { useRouter } from "expo-router";
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import AppIcon from "../../components/common/AppIcon";
import AppText from "../../components/common/AppText";
import ScreenLayout from "../../components/layout/ScreenLayout";
import { useContentBottomPadding } from "../../hooks/useContentBottomPadding";
import { useSession } from "../../hooks/useSession";
import { colors } from "../../theme/colors";
import { spacing } from "../../theme/spacing";

type Item = {
  label: string;
  icon: ComponentProps<typeof AppIcon>["name"];
  action?: () => void;
};

function Row({ label, icon, action }: Item) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !action }}
      disabled={!action}
      onPress={action}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={[styles.icon, !!action && styles.live]}>
        <AppIcon name={icon} color={colors.heading} size={20} />
      </View>
      <AppText style={{ flex: 1 }} weight="semibold" color={colors.heading}>
        {label}
      </AppText>
      {action ? (
        <AppIcon name="chevron-forward" size={18} color={colors.heading} />
      ) : (
        <AppText size="xs" color={colors.copy[700]}>
          Coming Soon
        </AppText>
      )}
    </Pressable>
  );
}

function Section({ title, items }: { title: string; items: Item[] }) {
  return (
    <View style={styles.section}>
      <AppText
        accessibilityRole="header"
        weight="bold"
        size="lg"
        color={colors.heading}
      >
        {title}
      </AppText>
      {items.map((item) => (
        <Row key={item.label} {...item} />
      ))}
    </View>
  );
}

export default function MenuScreen() {
  const company = useCompany();
  const contact = (url: string) => () => {
    void Linking.openURL(url).catch(() =>
      Alert.alert("Unable to open contact", "Please try again."),
    );
  };
  const router = useRouter();
  const { status } = useSession();
  const paddingBottom = useContentBottomPadding();
  return (
    <ScreenLayout activeTab="menu">
      {(confirmLogout) => (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom }]}>
          <AppText
            accessibilityRole="header"
            size="xl"
            weight="bold"
            color={colors.heading}
          >
            Menu
          </AppText>
          <View style={styles.section}>
            <Row
              label="All Services"
              icon="grid-outline"
              action={() => router.push("/services")}
            />
            <Row
              label="Safar Suraksha Login"
              icon="shield-checkmark-outline"
              action={() => {
                void Linking.openURL(SAFAR_LOGIN_URL).catch(() =>
                  Alert.alert("Unable to open Safar Suraksha", "Please try again."),
                );
              }}
            />
          </View>
          <Section
            title="My Account"
            items={[
              {
                label: "Profile",
                icon: "person-outline",
                action: () =>
                  router.push(
                    status === "authenticated" ? "/profile" : "/login",
                  ),
              },
              {
                label: "Wallet",
                icon: "wallet-outline",
                action: () => router.push("/wallet"),
              },
              {
                label: "My Review & Rating",
                icon: "star-outline",
                action: () =>
                  router.push(
                    status === "authenticated" ? "/my-review-rating" : "/login",
                  ),
              },
            ]}
          />
          <Section
            title="My Activity"
            items={[
              {
                label: "Rides",
                icon: "car-outline",
                action: () => router.push("/rides"),
              },
              {
                label: "My Purchase",
                icon: "receipt-outline",
                action: () => router.push("/my-purchase"),
              },
              {
                label: "Payment Requests",
                icon: "receipt-outline",
                action: () =>
                  router.push(
                    status === "authenticated" ? "/payment-requests" : "/login",
                  ),
              },
              {
                label: "Payment History",
                icon: "card-outline",
                action: () => router.push("/payment-history"),
              },
            ]}
          />
          <Section
            title="Communication"
            items={[
              {
                label: "Notifications",
                icon: "notifications-outline",
                action: () =>
                  router.navigate(
                    status === "authenticated" ? "/notifications" : "/login",
                  ),
              },
            ]}
          />
          <Section
            title="Help & Support"
            items={[
              {
                label: "Complaints",
                icon: "chatbox-ellipses-outline",
                action: () =>
                  router.push(
                    status === "authenticated" ? "/complaints" : "/login",
                  ),
              },
              {
                label: "FAQs",
                icon: "help-circle-outline",
                action: () => router.push("/faqs"),
              },
              ...(company
                ? [
                    {
                      label: "Call support · " + company.callingNumber,
                      icon: "call-outline" as const,
                      action: contact("tel:" + company.callingNumber),
                    },
                    {
                      label: "WhatsApp support",
                      icon: "logo-whatsapp" as const,
                      action: contact(
                        "https://wa.me/" +
                          company.whatsappNumber.replace(/\D/g, ""),
                      ),
                    },
                    {
                      label: company.supportEmail,
                      icon: "mail-outline" as const,
                      action: contact("mailto:" + company.supportEmail),
                    },
                    {
                      label: company.brandName + " website",
                      icon: "globe-outline" as const,
                      action: contact(company.websiteUrl),
                    },
                  ]
                : [
                    {
                      label: "Support details unavailable",
                      icon: "headset-outline" as const,
                    },
                  ]),
              {
                label: "Tutorials",
                icon: "play-circle-outline",
                action: () => router.push("/educational-videos"),
              },
            ]}
          />
          <Section
            title="Settings"
            items={[
              { label: "Language", icon: "language-outline" },
              {
                label: "Terms & Conditions",
                icon: "document-text-outline",
                action: () => router.push("/terms"),
              },
            ]}
          />
          {status === "authenticated" && (
            <Row
              label="Log out"
              icon="log-out-outline"
              action={confirmLogout}
            />
          )}
          {status === "guest" && (
            <Row
              label="Login"
              icon="log-in-outline"
              action={() => router.push("/login")}
            />
          )}
        </ScrollView>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, backgroundColor: "#F6F7FB" },
  section: { gap: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.paper,
  },
  pressed: { opacity: 0.72 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#EEF0F5",
    alignItems: "center",
    justifyContent: "center",
  },
  live: { backgroundColor: colors.accent.yellow },
});
