import { Avatar } from "@/shared/components/Avatar";
import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import MicOff from "lucide-react-native/icons/mic-off";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { RTCView, type MediaStream } from "../lib/webrtc";
import type { MediaState } from "../types";

type Props = {
  stream: MediaStream | null;
  doctorName: string;
  remoteMedia: MediaState;
  doctorLeft: boolean;
};

export const RemoteVideoView = ({ stream, doctorName, remoteMedia, doctorLeft }: Props) => {
  const { t } = useTranslation("teleconsultation");

  // com a câmera desligada o vídeo chega preto: mostra a foto e o aviso no lugar
  const showVideo = !!stream && !!RTCView && (remoteMedia.camera || remoteMedia.screen);

  let title = t("waiting.title", { name: doctorName });
  let subtitle = t("waiting.subtitle");
  if (stream) {
    title = doctorName;
    subtitle = t("remote.cameraOff");
  } else if (doctorLeft) {
    title = t("left.title", { name: doctorName });
    subtitle = t("left.subtitle");
  }

  return (
    <View className="flex-1">
      {/* o RTCView fica montado mesmo sem imagem: o áudio do médico sai por ele */}
      {stream && RTCView && (
        <RTCView
          streamURL={stream.toURL()}
          // a tela compartilhada não pode ser cortada; a câmera preenche o espaço
          objectFit={remoteMedia.screen ? "contain" : "cover"}
          style={{ flex: 1, backgroundColor: darkTheme.surface, opacity: showVideo ? 1 : 0 }}
        />
      )}

      {!showVideo && (
        <View className="absolute inset-0 items-center justify-center px-8">
          <Avatar name={doctorName} size="xl" />
          <Text
            className="mt-4 text-center"
            style={{
              color: darkTheme.textPrimary,
              fontFamily: fonts.headingSemiBold,
              fontSize: 18,
            }}
          >
            {title}
          </Text>
          <Text
            className="mt-1 text-center"
            style={{
              color: darkTheme.textSecondary,
              fontFamily: fonts.body,
              fontSize: 14,
            }}
          >
            {subtitle}
          </Text>
        </View>
      )}

      {stream && !remoteMedia.mic && (
        <View
          accessibilityLabel={t("remote.micOff")}
          className="absolute top-3 left-3 flex-row items-center rounded-full px-3 py-1.5"
          style={{ backgroundColor: darkTheme.dangerSubtle }}
        >
          <MicOff size={14} color={darkTheme.dangerText} />
          <Text
            className="ml-1.5"
            style={{ color: darkTheme.dangerText, fontFamily: fonts.bodySemiBold, fontSize: 12 }}
          >
            {t("remote.micOff")}
          </Text>
        </View>
      )}
    </View>
  );
};
