import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { fonts } from "@/shared/theme/constants/fonts";
import { useLocalSearchParams, useRouter } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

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
  const { t: tCommon } = useTranslation("common");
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

      router.replace("/(appointment)/list");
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
      <View
        className="flex-row items-center gap-2 px-4 pb-4 pt-12"
        style={{
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
          borderBottomWidth: 1,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          disabled={isSubmitting}
          accessibilityRole="button"
          accessibilityLabel={tCommon("a11y.back")}
          className="h-11 w-11 items-center justify-center rounded-full -ml-2"
        >
          <ChevronLeft size={24} color={theme.textPrimary} />
        </Pressable>
        <Text
          className="text-xl flex-1"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("myAppointments.pay.title")}
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-6" style={{ backgroundColor: theme.surface }}>
        <StepPayment data={payment} onChange={setPayment} errors={errors} summary={summary} />

        <View className="h-24" />
      </ScrollView>

      <View className="px-4 pt-3 pb-6" style={{ backgroundColor: theme.surface }}>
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
          onPress={outcomeUnknown ? () => router.replace("/(appointment)/list") : handlePay}
          loading={isSubmitting}
          disabled={!params.id}
        />
      </View>
    </KeyboardAvoidingView>
  );
};
