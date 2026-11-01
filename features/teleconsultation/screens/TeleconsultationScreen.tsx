import { useMyAppointments } from "@/features/appointment/hooks/useMyAppointments";
import { darkTheme } from "@/shared/theme/constants/dark";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CallControls } from "../components/CallControls";
import { ChatPanel } from "../components/ChatPanel";
import { ConsentDialog } from "../components/ConsentDialog";
import { LocalVideoPiP } from "../components/LocalVideoPiP";
import { RemoteVideoView } from "../components/RemoteVideoView";
import { TeleconsultationHeader } from "../components/TeleconsultationHeader";
import { useChat } from "../hooks/useChat";
import { useTelemedicineConsent } from "../hooks/useTelemedicineConsent";
import { useTeleconsultation } from "../hooks/useTeleconsultation";

import * as SecureStore from "expo-secure-store";
import { getAccessToken } from "@/shared/auth/tokenStore";
import { BASE_URL } from "@/shared/api/http";

export const TeleconsultationScreen = () => {
  const router = useRouter();
  const { t } = useTranslation("teleconsultation");
  const params = useLocalSearchParams<{ id?: string }>();

  // não existe GET de uma consulta só: busca a lista e procura pelo id (como no detalhe)
  const { appointments } = useMyAppointments();
  const appointment = appointments.find((a) => a.id === params.id);
  console.log(appointment);
  const doctorName = appointment?.doctorName ?? "";
  const doctorSpecialty = appointment?.doctorSpecialty ?? "";

  const consent = useTelemedicineConsent(params.id);
  const consented = consent.state === "accepted";
  const meetingCode = appointment?.meetingCode;

  const {
    localStream,
    remoteStream,
    status,
    isMicOn,
    isCameraOn,
    toggleMic,
    toggleCamera,
    endCall,
  } = useTeleconsultation({
    enabled: consented && !!meetingCode,
    meetingCode: meetingCode ?? "",
    apiBase: BASE_URL, 
    getAccessToken: getAccessToken,
  });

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
          doctorName={doctorName}
          specialty={doctorSpecialty}
          inCall={status === "in-call"}
        />
      </SafeAreaView>

      <View className="flex-1">
        <RemoteVideoView stream={remoteStream} doctorName={doctorName} />

        <LocalVideoPiP
          stream={localStream}
          isCameraOn={isCameraOn}
          selfName={t("self.label")}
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

      {!consented && (
        <ConsentDialog
          state={consent.state}
          term={consent.term}
          submitting={consent.submitting}
          failed={consent.failed}
          onAccept={consent.accept}
          onDecline={() => router.back()}
          onRetry={consent.reload}
        />
      )}
    </View>
  );
};
