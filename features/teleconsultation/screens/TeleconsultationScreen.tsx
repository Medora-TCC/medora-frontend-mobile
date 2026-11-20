import { useMyAppointments } from "@/features/appointment/hooks/useMyAppointments";
import { darkTheme } from "@/shared/theme/constants/dark";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { usePreventRemove } from "@react-navigation/native";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Alert, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CallControls } from "../components/CallControls";
import { CallNotice } from "../components/CallNotice";
import { ConsentDialog } from "../components/ConsentDialog";
import { LocalVideoPiP } from "../components/LocalVideoPiP";
import { RemoteVideoView } from "../components/RemoteVideoView";
import { TeleconsultationHeader } from "../components/TeleconsultationHeader";
import { useTelemedicineConsent } from "../hooks/useTelemedicineConsent";
import { useTeleconsultation } from "../hooks/useTeleconsultation";

import { getAccessToken } from "@/shared/auth/tokenStore";
import { BASE_URL } from "@/shared/api/http";

export const TeleconsultationScreen = () => {
  const router = useRouter();
  const navigation = useNavigation();
  const { t } = useTranslation("teleconsultation");
  const params = useLocalSearchParams<{ id?: string }>();

  // não existe GET de uma consulta só: busca a lista e procura pelo id (como no detalhe)
  const { appointments } = useMyAppointments();
  const appointment = appointments.find((a) => a.id === params.id);
  const doctorName = appointment?.doctorName ?? "";
  const doctorSpecialty = appointment?.doctorSpecialty ?? "";

  const consent = useTelemedicineConsent(params.id);
  const consented = consent.state === "accepted";
  const meetingCode = appointment?.meetingCode;

  const {
    localStream,
    remoteStream,
    remoteMedia,
    doctorLeft,
    status,
    problem,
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

  const confirmLeave = useCallback(
    (leave: () => void) => {
      Alert.alert(t("leave.title"), t("leave.message"), [
        { text: t("leave.stay"), style: "cancel" },
        {
          text: t("leave.confirm"),
          style: "destructive",
          onPress: () => {
            endCall();
            leave();
          },
        },
      ]);
    },
    [t, endCall],
  );

  // encerrar, voltar pelo gesto, pelo botão do Android ou pela seta: todos perguntam antes de sair
  // (repetir a mesma ação depois de confirmar não é bloqueada de novo)
  const handleEndCall = () => router.back();

  usePreventRemove(consented && status !== "ended", ({ data }) => {
    confirmLeave(() => navigation.dispatch(data.action));
  });

  return (
    <View className="flex-1" style={{ backgroundColor: darkTheme.surface }}>
      <StatusBar style="light" />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: darkTheme.surface }}>
        <TeleconsultationHeader
          doctorName={doctorName}
          specialty={doctorSpecialty}
          inCall={status === "in-call"}
          reconnecting={status === "reconnecting"}
        />
      </SafeAreaView>

      <View className="flex-1">
        <RemoteVideoView
          stream={remoteStream}
          doctorName={doctorName}
          doctorImage={appointment?.doctorImage}
          remoteMedia={remoteMedia}
          doctorLeft={doctorLeft}
        />

        <LocalVideoPiP
          stream={localStream}
          isCameraOn={isCameraOn}
          selfName={t("self.label")}
        />

        <CallNotice status={status} problem={problem} />
      </View>

      <SafeAreaView edges={["bottom"]} style={{ backgroundColor: darkTheme.surface }}>
        <CallControls
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          onToggleMic={toggleMic}
          onToggleCamera={toggleCamera}
          onEndCall={handleEndCall}
        />
      </SafeAreaView>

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
