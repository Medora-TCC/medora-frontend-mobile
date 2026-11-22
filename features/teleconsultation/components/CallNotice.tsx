import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import type { CallProblem, CallStatus } from "../types";

type Props = {
  status: CallStatus;
  problem: CallProblem | null;
};

// problemas que não se resolvem sozinhos (vermelho); os outros o app está tentando resolver (amarelo)
const BLOCKING: CallProblem[] = ["unsupported", "permission", "notAllowed", "finished"];

// aviso sobre o vídeo quando a chamada não pode seguir ou a conexão caiu, no lugar de só "aguardando"
export const CallNotice = ({ status, problem }: Props) => {
  const { t } = useTranslation("teleconsultation");

  const key = problem ?? (status === "reconnecting" ? "reconnecting" : null);
  if (!key) return null;

  const blocking = !!problem && BLOCKING.includes(problem);

  return (
    <View
      accessibilityRole="alert"
      className="absolute left-4 right-4 bottom-4 rounded-lg px-4 py-3"
      style={{ backgroundColor: blocking ? darkTheme.dangerSubtle : darkTheme.warningSubtle }}
    >
      <Text
        style={{
          color: blocking ? darkTheme.dangerText : darkTheme.warningText,
          fontFamily: fonts.bodySemiBold,
          fontSize: 14,
        }}
      >
        {t(`notice.${key}`)}
      </Text>
    </View>
  );
};
