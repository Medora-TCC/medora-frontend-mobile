import { darkTheme } from "@/shared/theme/constants/dark";
import { Mic, MicOff, PhoneOff, Video, VideoOff, MessageCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { CallButton } from "./CallButton";

type Props = {
  isMicOn: boolean;
  isCameraOn: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onEndCall: () => void;
  onToggleChat: () => void;
};

export const CallControls = ({
  isMicOn,
  isCameraOn,
  onToggleMic,
  onToggleCamera,
  onEndCall,
  onToggleChat
}: Props) => {
  const { t } = useTranslation("teleconsultation");

  return (
    <View
      className="flex-row items-center justify-around px-6 pt-4 pb-8"
      style={{ backgroundColor: darkTheme.surface }}
    >
      <CallButton
        icon={isMicOn ? Mic : MicOff}
        active={isMicOn}
        onPress={onToggleMic}
        accessibilityLabel={t(isMicOn ? "actions.muteMic" : "actions.unmuteMic")}
      />
      <CallButton
        icon={isCameraOn ? Video : VideoOff}
        active={isCameraOn}
        onPress={onToggleCamera}
        accessibilityLabel={t(isCameraOn ? "actions.stopCamera" : "actions.startCamera")}
      />
      <CallButton
        icon={MessageCircle}
        onPress={onToggleChat}
        accessibilityLabel={t("chat.a11y.open")}
      />
      <CallButton
        icon={PhoneOff}
        variant="danger"
        onPress={onEndCall}
        accessibilityLabel={t("actions.endCall")}
      />
    </View>
  );
};
