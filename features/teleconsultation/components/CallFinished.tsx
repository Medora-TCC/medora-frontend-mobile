import { Button } from "@/shared/components/Button";
import { darkTheme } from "@/shared/theme/constants/dark";
import { fonts } from "@/shared/theme/constants/fonts";
import CircleCheck from "lucide-react-native/icons/circle-check";
import Clock from "lucide-react-native/icons/clock";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  // o médico concluiu o atendimento; senão, só acabou o horário da sala
  completed: boolean;
  onBack: () => void;
};

// cobre a sala quando a consulta acabou: não adianta esperar o médico nem tentar entrar de novo
export const CallFinished = ({ completed, onBack }: Props) => {
  const { t } = useTranslation("teleconsultation");
  const Icon = completed ? CircleCheck : Clock;
  const key = completed ? "completed" : "ended";

  return (
    <SafeAreaView
      className="absolute inset-0 items-center justify-center px-8"
      style={{ backgroundColor: darkTheme.surface }}
    >
      <View
        className="items-center justify-center rounded-full mb-5"
        style={{ width: 80, height: 80, backgroundColor: completed ? darkTheme.successSubtle : darkTheme.warningSubtle }}
      >
        <Icon size={40} color={completed ? darkTheme.successText : darkTheme.warningText} />
      </View>
      <Text
        className="text-center"
        style={{ color: darkTheme.textPrimary, fontFamily: fonts.headingSemiBold, fontSize: 20 }}
      >
        {t(`finished.${key}.title`)}
      </Text>
      <Text
        className="mt-2 mb-8 text-center"
        style={{ color: darkTheme.textSecondary, fontFamily: fonts.body, fontSize: 15 }}
      >
        {t(`finished.${key}.subtitle`)}
      </Text>
      <View className="w-full">
        <Button title={t("finished.back")} onPress={onBack} />
      </View>
    </SafeAreaView>
  );
};
