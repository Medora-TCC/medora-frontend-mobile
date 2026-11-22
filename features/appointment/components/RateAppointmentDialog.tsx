import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { MyAppointment } from "../types/myAppointment";
import { StarRatingInput } from "./StarRatingInput";

type Props = {
  visible: boolean;
  appointment: MyAppointment | null;
  onClose: () => void;
  onSubmit: (rating: number) => void;
  submitting?: boolean;
  error?: string;
};

export const RateAppointmentDialog = ({
  visible,
  appointment,
  onClose,
  onSubmit,
  submitting = false,
  error,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const [rating, setRating] = useState(0);

  useEffect(() => {
    if (visible && appointment) {
      setRating(appointment.userRating ?? 0);
    }
  }, [visible, appointment]);

  if (!appointment) return null;

  const canSubmit = rating > 0;

  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title={t("myAppointments.rateDialog.title")}
      footer={
        <>
          {/* enviando: só o botão de avaliar (com o carregando) fica na tela */}
          {!submitting && (
            <Button
              title={t("myAppointments.rateDialog.cancel")}
              onPress={onClose}
              variant="secondary"
            />
          )}
          <Button
            title={t("myAppointments.rateDialog.submit")}
            onPress={() => canSubmit && onSubmit(rating)}
            variant="primary"
            disabled={!canSubmit || submitting} loading={submitting}
          />
        </>
      }
    >
      <Text
        className="text-sm mb-1"
        style={{ color: theme.textSecondary, fontFamily: fonts.body }}
      >
        {t("myAppointments.rateDialog.promptBefore")}
        <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
          {appointment.doctorName}
        </Text>
        {t("myAppointments.rateDialog.promptAfter")}
      </Text>

      <View className="my-4">
        <StarRatingInput value={rating} onChange={setRating} />
      </View>

      {!!error && (
        <Text
          accessibilityRole="alert"
          className="text-sm"
          style={{ color: theme.danger, fontFamily: fonts.body }}
        >
          {error}
        </Text>
      )}
    </Dialog>
  );
};
