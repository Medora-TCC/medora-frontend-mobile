import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { ScreenFooter } from "@/shared/components/ScreenFooter";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

import { payAppointment } from "../api/payment";
import { StepPayment } from "../components/steps/StepPayment";
import { AppointmentSummary } from "../components/AppointmentSummaryCard";
import { useMyAppointments } from "../hooks/useMyAppointments";
import { EMPTY_PAYMENT } from "../hooks/useRegisterAppointmentForm";
import { AppointmentPaymentData } from "../types/appointment";
import { validatePayment } from "../validation/appointment.validation";
import { cardPaymentErrorKey, isPaymentOutcomeUnknown, tokenizeCard } from "../utils/cardPayment";

// Paga uma teleconsulta que já foi agendada (por exemplo, depois de um cartão recusado).
export const PayAppointmentScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("appointments");
  const params = useLocalSearchParams<{ id?: string }>();

  const [payment, setPayment] = useState<AppointmentPaymentData>({ ...EMPTY_PAYMENT });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  // a resposta do pagamento se perdeu: não dá para saber se foi cobrado, então não oferece nova tentativa
  const [outcomeUnknown, setOutcomeUnknown] = useState(false);

  const { appointments } = useMyAppointments();
  const summary = useMemo<AppointmentSummary | undefined>(() => {
    const appointment = appointments.find((item) => item.id === params.id);
    return appointment && { doctorName: appointment.doctorName, date: appointment.date, time: appointment.time };
  }, [appointments, params.id]);

  const handlePay = async () => {
    if (isSubmitting || !params.id) return;

    setSubmitError(undefined);

    const validation = validatePayment(payment, t);
    setErrors(validation);

    if (Object.keys(validation).length > 0) return;

    setIsSubmitting(true);

    try {
      const card = await tokenizeCard(payment);

      await payAppointment(params.id, {
        token: card.token,
        paymentMethodId: card.brand,
        installments: Number.parseInt(payment.installments, 10) || 1,
      });

      router.replace("/(tabs)/list");
    } catch (error) {
      setOutcomeUnknown(isPaymentOutcomeUnknown(error));
      setSubmitError(t(cardPaymentErrorKey(error)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <ScreenHeader
        title={t("myAppointments.pay.title")}
        onBack={() => {
          if (!isSubmitting) router.back();
        }}
      />

      <ScrollView className="flex-1 px-4 pt-6" style={{ backgroundColor: theme.surface }}>
        <StepPayment data={payment} onChange={setPayment} errors={errors} summary={summary} />

        <View className="h-24" />
      </ScrollView>

      <ScreenFooter>
        {!!submitError && (
          <Text
            accessibilityRole="alert"
            className="text-sm text-center mb-3"
            style={{ color: theme.danger }}
          >
            {submitError}
          </Text>
        )}

        <Button
          title={
            outcomeUnknown
              ? t("appointment.actions.viewAppointments")
              : isSubmitting
                ? t("appointment.actions.processingPayment")
                : t("myAppointments.pay.confirm")
          }
          onPress={outcomeUnknown ? () => router.replace("/(tabs)/list") : handlePay}
          loading={isSubmitting}
          disabled={!params.id}
        />
      </ScreenFooter>
    </KeyboardAvoidingView>
  );
};
