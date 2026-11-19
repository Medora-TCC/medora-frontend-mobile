import { useTheme } from "@/providers/ThemeProvider";
import { fonts } from "@/shared/theme/constants/fonts";
import { formatCurrency } from "@/shared/utils/currency";
import { useSpecialtyLabel } from "@/features/doctor/utils/specialtyLabel";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConsultationType } from "../types/appointment";

export type AppointmentSummary = {
  doctorName: string;
  doctorSpecialty?: string;
  // "dd/MM/yyyy" e "HH:mm"
  date?: string;
  time?: string;
  consultationType?: ConsultationType;
  price?: number;
  // últimos dígitos do cartão, só na confirmação
  cardLastDigits?: string;
};

type Props = { summary: AppointmentSummary };

// Lembra para quem e quando é a consulta no pagamento e na confirmação
export const AppointmentSummaryCard = ({ summary }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const specialtyLabel = useSpecialtyLabel();
  const { doctorName, doctorSpecialty, date, time, consultationType, price, cardLastDigits } = summary;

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
          {doctorSpecialty.split(", ").map(specialtyLabel).join(", ")}
        </Text>
      )}

      {!!date && !!time && (
        <Text className="text-sm mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t("appointment.summary.when", { date, time })}
        </Text>
      )}

      {!!consultationType && (
        <Text className="text-sm mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t(
            consultationType === ConsultationType.TELEMEDICINE
              ? "appointment.consultation.telemedicine"
              : "appointment.consultation.inPerson",
          )}
        </Text>
      )}

      {!!cardLastDigits && (
        <Text className="text-sm mt-1" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
          {t("appointment.summary.card", { digits: cardLastDigits })}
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
