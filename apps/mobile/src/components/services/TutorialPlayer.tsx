import { useState } from "react";
import { Button, Modal, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { youtubeId } from "../../api/tutorials";
import { colors } from "../../theme/colors";
import AppText from "../common/AppText";

export default function TutorialPlayer({ videoUrl, onClose }: {
  videoUrl: string;
  onClose: () => void;
}) {
  const id = youtubeId(videoUrl);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const origin = "https://wahano.com";
  return (
    <Modal visible onRequestClose={onClose} supportedOrientations={["portrait", "landscape"]}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.brand[600] }}>
        <View style={{ alignSelf: "flex-end" }}>
          <Button title="Close" onPress={onClose} />
        </View>
        {failed || !id ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <AppText color={colors.paper}>Unable to load this tutorial.</AppText>
            <Button title="Retry" onPress={() => { setFailed(false); setAttempt(attempt + 1); }} />
          </View>
        ) : (
          <WebView
            key={attempt}
            source={{
              uri: "https://www.youtube.com/embed/" + id + "?autoplay=1&playsinline=1&fs=1",
              headers: { Referer: origin + "/" },
            }}
            onShouldStartLoadWithRequest={({ url }) =>
              url.startsWith("https://www.youtube.com/embed/") || url === "about:blank"
            }
            allowsFullscreenVideo
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            onError={() => setFailed(true)}
            onHttpError={({ nativeEvent }) => {
              if (nativeEvent.url.startsWith("https://www.youtube.com/embed/")) setFailed(true);
            }}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}
