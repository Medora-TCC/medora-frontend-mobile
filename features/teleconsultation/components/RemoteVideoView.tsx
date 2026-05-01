import { Avatar } from "@/shared/components/Avatar";
import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { RTCView, type MediaStream } from "../lib/webrtc";

type Props = {
  stream: MediaStream | null;
  doctorName: string;
};

export const RemoteVideoView = ({ stream, doctorName }: Props) => {
  const { t } = useTranslation("teleconsultation");

  if (stream && RTCView) {
    return (
      <RTCView
        streamURL={stream.toURL()}
        objectFit="cover"
        style={{ flex: 1, backgroundColor: darkTheme.surface }}
      />
    );
  }

  return (
    <View className="flex-1 items-center justify-center px-8">
      <Avatar name={doctorName} size="xl" />
      <Text
        className="mt-4 text-center"
        style={{
          color: darkTheme.textPrimary,
          fontFamily: fonts.headingSemiBold,
          fontSize: 18,
        }}
      >
        {t("waiting.title", { name: doctorName })}
      </Text>
      <Text
        className="mt-1 text-center"
        style={{
          color: darkTheme.textSecondary,
          fontFamily: fonts.body,
          fontSize: 14,
        }}
      >
        {t("waiting.subtitle")}
      </Text>
    </View>
  );
};
