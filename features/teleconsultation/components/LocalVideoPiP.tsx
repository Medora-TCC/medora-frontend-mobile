import { Avatar } from "@/shared/components/Avatar";
import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

import { RTCView, type MediaStream } from "../lib/webrtc";

type Props = {
  stream: MediaStream | null;
  isCameraOn: boolean;
  selfName: string;
};

const PIP_WIDTH = 96;
const PIP_HEIGHT = 128;

export const LocalVideoPiP = ({ stream, isCameraOn, selfName }: Props) => {
  const { t } = useTranslation("teleconsultation");

  return (
    <View
      className="absolute right-4 top-16 overflow-hidden items-center justify-center"
      style={{
        width: PIP_WIDTH,
        height: PIP_HEIGHT,
        borderRadius: 12,
        backgroundColor: darkTheme.surfaceAlt,
        borderWidth: 1,
        borderColor: darkTheme.border,
      }}
    >
      {stream && isCameraOn && RTCView ? (
        <RTCView
          streamURL={stream.toURL()}
          objectFit="cover"
          mirror
          zOrder={1}
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        <>
          <Avatar name={selfName} size="md" />
          <Text
            className="mt-2"
            style={{
              color: darkTheme.textSecondary,
              fontFamily: fonts.body,
              fontSize: 12,
            }}
          >
            {t("self.label")}
          </Text>
        </>
      )}
    </View>
  );
};
