import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { InfoBanner } from "@/shared/components/InfoBanner";
import { AppointmentSummary, AppointmentSummaryCard } from "../AppointmentSummaryCard";

type Props = {
  summary?: AppointmentSummary;
};

// última conferência antes de agendar: tudo o que foi escolhido nos passos anteriores
export const StepConfirmation = ({ summary }: Props) => {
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

      {summary && <AppointmentSummaryCard summary={summary} />}

      <InfoBanner text={t("appointment.confirmation.cancellationPolicy")} />
    </View>
  );
};
