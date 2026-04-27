import { useTheme } from "@/providers/ThemeProvider";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { InfoBanner } from "@/shared/components/InfoBanner";
import { TimeSlotPicker } from "@/shared/components/TimeSlotPicker";
import { fonts } from "@/shared/theme/constants/fonts";

import { AppointmentScheduleData } from "../../types/appointment";
import { ConsultationTypeSelector } from "../ConsultationTypeSelector";

type Props = {
  data: AppointmentScheduleData;
  onChange: (data: AppointmentScheduleData) => void;
  errors: Record<string, string>;
  availableSlots: string[];
};

export const StepSchedule = ({ data, onChange, errors, availableSlots }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  const setField =
    <K extends keyof AppointmentScheduleData>(field: K) =>
    (value: AppointmentScheduleData[K]) =>
      onChange({ ...data, [field]: value });

  return (
    <View>
      <Text
        className="text-2xl mb-1"
        style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
      >
        {t("appointment.schedule.title")}
      </Text>

      <Text className="text-sm mb-6" style={{ color: theme.textSecondary }}>
        {t("appointment.schedule.subtitle")}
      </Text>

      <ConsultationTypeSelector
        value={data.consultationType}
        onChange={setField("consultationType")}
      />

      <Text className="mt-6 mb-2 text-sm" style={{ color: theme.textSecondary }}>
        {t("appointment.schedule.availableSlots")}
      </Text>

      <TimeSlotPicker
        slots={availableSlots}
        selected={data.selectedTime}
        onSelect={setField("selectedTime")}
      />

      {!!(errors.selectedTime) && (
        <Text className="text-xs mt-2" style={{ color: theme.danger }}>
          {errors.selectedTime}
        </Text>
      )}

      <InfoBanner text={t("appointment.schedule.durationInfo")} />
    </View>
  );
};
