import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import AlertTriangle from "lucide-react-native/icons/triangle-alert";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ConsultationType } from "../types/appointment";
import { MyAppointment } from "../types/myAppointment";

type Props = {
  visible: boolean;
  appointment: MyAppointment | null;
  onClose: () => void;
  onConfirm: (appointmentId: string) => void;
  submitting?: boolean;
  error?: string;
};

export const CancelAppointmentDialog = ({
  visible,
  appointment,
  onClose,
  onConfirm,
  submitting = false,
  error,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");

  if (!appointment) return null;

  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title={t("myAppointments.cancelDialog.title")}
      footer={
        <>
          {/* enviando: só o botão principal (com o carregando) fica, senão ele cresce e empurra o outro para fora */}
          {!submitting && (
            <Button
              title={t("myAppointments.cancelDialog.keep")}
              onPress={onClose}
              variant="secondary"
            />
          )}
          <Button
            title={t("myAppointments.cancelDialog.confirm")}
            onPress={() => onConfirm(appointment.id)}
            variant="primary"
            disabled={submitting} loading={submitting}
          />
        </>
      }
    >
      <View
        className="flex-row items-start gap-3 p-3 rounded-lg mb-4"
        style={{ backgroundColor: theme.warningSubtle }}
      >
        <AlertTriangle size={20} color={theme.warningText} />
        <Text
          className="flex-1 text-sm"
          style={{ color: theme.warningText, fontFamily: fonts.body, lineHeight: 20 }}
        >
          {t("myAppointments.cancelDialog.policy")}
        </Text>
      </View>

      <Text
        className="text-sm"
        style={{ color: theme.textSecondary, fontFamily: fonts.body, lineHeight: 20 }}
      >
        {t("myAppointments.cancelDialog.bodyBefore")}
        <Text style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
          {appointment.doctorName}
        </Text>
        {t("myAppointments.cancelDialog.bodyAfter", {
          date: appointment.date,
          time: appointment.time,
        })}
      </Text>

      {appointment.consultationType === ConsultationType.TELEMEDICINE && (
        <Text
          className="text-sm mt-3"
          style={{ color: theme.textSecondary, fontFamily: fonts.body, lineHeight: 20 }}
        >
          {t("myAppointments.cancelDialog.refundInfo")}
        </Text>
      )}

      {!!error && (
        <Text
          accessibilityRole="alert"
          className="text-sm mt-3"
          style={{ color: theme.danger, fontFamily: fonts.body }}
        >
          {error}
        </Text>
      )}
    </Dialog>
  );
};
