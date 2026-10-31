import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { formatCurrency } from "@/shared/utils/currency";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

export type AppointmentSummary = {
  doctorName: string;
  doctorSpecialty?: string;
  // "dd/MM/yyyy" e "HH:mm"
  date?: string;
  time?: string;
  price?: number;
};

type Props = { summary: AppointmentSummary };

// Lembra para quem e quando é a consulta na hora de digitar o cartão
export const AppointmentSummaryCard = ({ summary }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const { doctorName, doctorSpecialty, date, time, price } = summary;

  return (
    <View
      className="rounded-lg border p-3 mb-4"
      style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.border }}
    >
      <Text className="text-xs" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
        {t("appointment.summary.title")}
      </Text>

      <Text className="text-base mt-1" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
        {doctorName}
      </Text>

      {!!doctorSpecialty && (
        <Text className="text-sm" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {doctorSpecialty}
        </Text>
      )}

      {!!date && !!time && (
        <Text className="text-sm mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t("appointment.summary.when", { date, time })}
        </Text>
      )}

      {price !== undefined && (
        <Text className="text-sm mt-1" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
          {t("appointment.summary.price", { price: formatCurrency(price) })}
        </Text>
      )}
    </View>
  );
};
