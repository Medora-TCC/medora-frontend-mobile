import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TextInput, View } from "react-native";
import { MyAppointment } from "../types/myAppointment";
import { StarRatingInput } from "./StarRatingInput";

type Props = {
  visible: boolean;
  appointment: MyAppointment | null;
  onClose: () => void;
  onSubmit: (appointmentId: string, rating: number, comment: string) => void;
};

export const RateAppointmentDialog = ({ visible, appointment, onClose, onSubmit }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (visible && appointment) {
      setRating(appointment.userRating ?? 0);
      setComment("");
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
          <Button
            title={t("myAppointments.rateDialog.cancel")}
            onPress={onClose}
            variant="secondary"
          />
          <Button
            title={t("myAppointments.rateDialog.submit")}
            onPress={() => canSubmit && onSubmit(appointment.id, rating, comment)}
            variant="primary"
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

      <Text
        className="text-sm mb-2"
        style={{ color: theme.textSecondary, fontFamily: fonts.body }}
      >
        {t("myAppointments.rateDialog.commentLabel")}
      </Text>
      <TextInput
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={4}
        placeholder={t("myAppointments.rateDialog.commentPlaceholder")}
        placeholderTextColor={theme.textMuted}
        className="rounded-md border px-3 py-2 text-base"
        style={{
          borderColor: theme.border,
          backgroundColor: theme.surface,
          color: theme.textPrimary,
          fontFamily: fonts.body,
          minHeight: 96,
          textAlignVertical: "top",
        }}
      />
    </Dialog>
  );
};
