import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Dialog } from "@/shared/components/Dialog";
import { fonts } from "@/shared/theme/constants/fonts";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ISSUE_REASONS, IssueReason } from "../api/issues";
import { MyAppointment, SUPPORT_EMAIL } from "../types/myAppointment";

type Props = {
  visible: boolean;
  appointment: MyAppointment | null;
  onClose: () => void;
  onSubmit: (reason: IssueReason) => void;
  submitting?: boolean;
  error?: string;
};

export const ReportIssueDialog = ({
  visible,
  appointment,
  onClose,
  onSubmit,
  submitting = false,
  error,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation("appointments");
  const [reason, setReason] = useState<IssueReason | null>(null);

  useEffect(() => {
    if (visible) setReason(null);
  }, [visible]);

  if (!appointment) return null;

  return (
    <Dialog
      visible={visible}
      onClose={onClose}
      title={t("myAppointments.issueDialog.title")}
      footer={
        <>
          {/* enviando: só o botão principal (com o carregando) fica, senão ele cresce e empurra o outro para fora */}
          {!submitting && (
            <Button
              title={t("myAppointments.issueDialog.cancel")}
              onPress={onClose}
              variant="secondary"
            />
          )}
          <Button
            title={t("myAppointments.issueDialog.submit")}
            onPress={() => reason && onSubmit(reason)}
            variant="primary"
            disabled={!reason || submitting} loading={submitting}
          />
        </>
      }
    >
      <Text className="text-sm mb-3" style={{ color: theme.textSecondary, fontFamily: fonts.body }}>
        {t("myAppointments.issueDialog.prompt")}
      </Text>

      <View accessibilityRole="radiogroup" className="gap-2">
        {ISSUE_REASONS.map((option) => {
          const selected = option === reason;
          return (
            <Pressable
              key={option}
              onPress={() => setReason(option)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              className="flex-row items-center gap-3 rounded-lg border px-3 py-3"
              style={{
                borderColor: selected ? theme.primary : theme.border,
                backgroundColor: theme.surface,
              }}
            >
              <View
                className="h-5 w-5 items-center justify-center rounded-full border-2"
                style={{ borderColor: selected ? theme.primary : theme.textMuted }}
              >
                {selected && <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.primary }} />}
              </View>
              <Text className="flex-1 text-sm" style={{ color: theme.textPrimary, fontFamily: fonts.bodySemiBold }}>
                {t(`myAppointments.issueDialog.reasons.${option}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text className="text-xs mt-3" style={{ color: theme.textMuted, fontFamily: fonts.body }}>
        {t("myAppointments.issueDialog.note")}
      </Text>

      {!!error && (
        <Text
          accessibilityRole="alert"
          className="text-sm mt-2"
          style={{ color: theme.danger, fontFamily: fonts.body }}
        >
          {`${error} ${t("myAppointments.detail.issueBlocked.email", { email: SUPPORT_EMAIL })}`}
        </Text>
      )}
    </Dialog>
  );
};
