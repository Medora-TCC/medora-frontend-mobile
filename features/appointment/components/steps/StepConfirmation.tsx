import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Switch, Text, View } from "react-native";

import { InfoBanner } from "@/shared/components/InfoBanner";
import { AppointmentConfirmationData } from "../../types/appointment";

type Props = {
  data: AppointmentConfirmationData;
  onChange: (data: AppointmentConfirmationData) => void;
};

export const StepConfirmation = ({ data, onChange }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  return (
    <View>
      <Text
        className="text-2xl mb-4"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {t("appointment.confirmation.title")}
      </Text>

      <InfoBanner text={t("appointment.confirmation.cancellationPolicy")} />

      <View
        className="flex-row justify-between items-center mt-4 p-3 rounded-lg border"
        style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
      >
        <Text className="flex-1 pr-3" style={{ color: theme.textPrimary }}>
          {t("appointment.confirmation.reminder")}
        </Text>

        <Switch
          value={data.enableReminder}
          onValueChange={(enabled) =>
            onChange({ ...data, enableReminder: enabled })
          }
          trackColor={{ false: theme.border, true: theme.primary }}
          thumbColor={theme.surface}
          ios_backgroundColor={theme.border}
        />
      </View>
    </View>
  );
};