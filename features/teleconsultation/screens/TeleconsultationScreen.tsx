import { darkTheme } from "@/shared/theme/constants/dark";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CallControls } from "../components/CallControls";
import { ChatPanel } from "../components/ChatPanel";
import { ConsentDialog } from "../components/ConsentDialog";
import { LocalVideoPiP } from "../components/LocalVideoPiP";
import { RemoteVideoView } from "../components/RemoteVideoView";
import { TeleconsultationHeader } from "../components/TeleconsultationHeader";
import { useChat } from "../hooks/useChat";
import { useTeleconsultation } from "../hooks/useTeleconsultation";
import type { Doctor } from "../types";

const MOCK_DOCTOR: Doctor = {
  name: "Dra. Mariana Oliveira",
  specialty: "Cardiologia",
};
const MOCK_SELF_NAME = "Ana Carolina";

export const TeleconsultationScreen = () => {
  const router = useRouter();
  const {
    localStream,
    remoteStream,
    status,
    isMicOn,
    isCameraOn,
    toggleMic,
    toggleCamera,
    endCall,
  } = useTeleconsultation();

  const [consented, setConsented] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const { messages, sendMessage } = useChat();

  const handleEndCall = () => {
    endCall();
    router.back();
  };

  return (
    <View className="flex-1" style={{ backgroundColor: darkTheme.surface }}>
      <StatusBar style="light" />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: darkTheme.surface }}>
        <TeleconsultationHeader
          doctorName={MOCK_DOCTOR.name}
          specialty={MOCK_DOCTOR.specialty}
          inCall={status === "in-call"}
        />
      </SafeAreaView>

      <View className="flex-1">
        <RemoteVideoView stream={remoteStream} doctorName={MOCK_DOCTOR.name} />

        <LocalVideoPiP
          stream={localStream}
          isCameraOn={isCameraOn}
          selfName={MOCK_SELF_NAME}
        />
      </View>

      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: darkTheme.surface }}>
        <CallControls
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onEndCall={handleEndCall}
          onToggleChat={() => setShowChat(true)}
        />
      </SafeAreaView>

      <ChatPanel
        visible={showChat}
        onClose={() => setShowChat(false)}
        messages={messages}
        onSend={sendMessage}
      />

      <ConsentDialog
        visible={!consented}
        onAccept={() => setConsented(true)}
        onDecline={() => router.back()}
      />
    </View>
  );
};
