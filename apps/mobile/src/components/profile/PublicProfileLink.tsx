import { useState } from "react";
import {
  Alert,
  Linking,
  Pressable,
  Share,
  StyleSheet,
  View,
} from "react-native";
import AppText from "../common/AppText";
import { colors } from "../../theme/colors";
import { API_BASE_URL, WEB_BASE_URL } from "../../config/environment";
import {
  checkPublicProfile,
  driverPublicUrl,
  isLocalProfileUrl,
} from "../../utils/publicProfileLink";

export default function PublicProfileLink({ code }: { code?: string | null }) {
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const link = code ? driverPublicUrl(code, API_BASE_URL, WEB_BASE_URL) : null;
  async function open() {
    if (!link || !code || checking) return;
    setChecking(true);
    setError("");
    try {
      await checkPublicProfile(link, code);
      await Linking.openURL(link);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Unable to open public profile.",
      );
    } finally {
      setChecking(false);
    }
  }
  return (
    <View style={styles.box}>
      <AppText weight="bold">Public profile link</AppText>
      {link ? (
        <>
          <AppText selectable size="sm" color={colors.brand[800]}>
            {link}
          </AppText>
          <AppText size="xs">
            Anyone with this link can see your public profile and contact your
            registered number.
          </AppText>
          {isLocalProfileUrl(link) && (
            <AppText size="xs" color={colors.copy[700]}>
              Local testing link — works only while the website is running and
              the recipient can reach your computer.
            </AppText>
          )}
          <View style={styles.row}>
            <Pressable
              style={styles.action}
              accessibilityRole="button"
              onPress={() =>
                void Share.share({ message: link }).catch(() =>
                  Alert.alert("Unable to share link"),
                )
              }
            >
              <AppText color={colors.paper} weight="bold">
                Share link
              </AppText>
            </Pressable>
            <Pressable
              style={styles.secondary}
              accessibilityRole="button"
              disabled={checking}
              onPress={() => void open()}
            >
              <AppText color={colors.heading} weight="bold">
                {checking ? "Checking…" : "Open link"}
              </AppText>
            </Pressable>
          </View>
          {!!error && (
            <AppText size="sm" color={colors.danger} accessibilityRole="alert">
              {error}
            </AppText>
          )}
        </>
      ) : (
        <AppText size="sm">
          Your permanent public link becomes available after a Review & Rating
          subscription or ride allocation.
        </AppText>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  box: { gap: 9, width: "100%" },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 7 },
  action: {
    backgroundColor: colors.action,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  secondary: {
    borderColor: colors.heading,
    borderWidth: 1,
    padding: 11,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: colors.paper,
  },
});
