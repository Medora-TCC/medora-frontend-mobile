import { useTheme } from "@/providers/ThemeProvider";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";

import { DayAvailability } from "@/features/doctor/api/availability";
import { InfoBanner } from "@/shared/components/InfoBanner";
import { Loading } from "@/shared/components/Loading";
import { TimeSlotPicker } from "@/shared/components/TimeSlotPicker";
import { fonts } from "@/shared/theme/constants/fonts";

import { AvailabilityStatus } from "../../hooks/useRegisterAppointmentForm";
import { AppointmentScheduleData } from "../../types/appointment";
import { ConsultationTypeSelector } from "../ConsultationTypeSelector";
import { DaySelector } from "../DaySelector";

type Props = {
  data: AppointmentScheduleData;
  onChange: (data: AppointmentScheduleData) => void;
  errors: Record<string, string>;
  availability: DayAvailability[];
  availabilityStatus: AvailabilityStatus;
  onRetry: () => void;
};

export const StepSchedule = ({
  data,
  onChange,
  errors,
  availability,
  availabilityStatus,
  onRetry,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  const setField =
    <K extends keyof AppointmentScheduleData>(field: K) =>
    (value: AppointmentScheduleData[K]) =>
      onChange({ ...data, [field]: value });

  // horário é do dia escolhido; trocar o dia invalida o horário
  const setDate = (selectedDate: string) =>
    onChange({ ...data, selectedDate, selectedTime: undefined });

  const slotsOfDay =
    availability.find((day) => day.date === data.selectedDate)?.slots.map((slot) => slot.time) ?? [];

  const renderAvailability = () => {
    if (availabilityStatus === "loading") {
      return (
        <View className="items-center py-8">
          <Loading />
        </View>
      );
    }

    if (availabilityStatus === "error") {
      return (
        <View className="items-center py-6">
          <Text className="text-sm text-center" style={{ color: theme.textSecondary }}>
            {t("appointment.schedule.loadError")}
          </Text>

          <Pressable onPress={onRetry} className="mt-2 py-2">
            <Text className="text-sm" style={{ color: theme.primary, fontFamily: fonts.body }}>
              {t("appointment.schedule.retry")}
            </Text>
          </Pressable>
        </View>
      );
    }

    if (availability.length === 0) {
      return (
        <Text className="text-sm text-center py-6" style={{ color: theme.textSecondary }}>
          {t("appointment.schedule.noSlots")}
        </Text>
      );
    }

    return (
      <>
        <Text className="mt-6 mb-2 text-sm" style={{ color: theme.textSecondary }}>
          {t("appointment.schedule.date")}
        </Text>

        <DaySelector
          days={availability.map((day) => day.date)}
          selected={data.selectedDate}
          onSelect={setDate}
        />

        <Text className="mt-6 mb-2 text-sm" style={{ color: theme.textSecondary }}>
          {t("appointment.schedule.availableSlots")}
        </Text>

        <TimeSlotPicker
          slots={slotsOfDay}
          selected={data.selectedTime}
          onSelect={setField("selectedTime")}
        />
      </>
    );
  };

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

      {renderAvailability()}

      {!!(errors.selectedTime) && (
        <Text className="text-xs mt-2" style={{ color: theme.danger }}>
          {errors.selectedTime}
        </Text>
      )}

      <InfoBanner text={t("appointment.schedule.durationInfo")} />
    </View>
  );
};
