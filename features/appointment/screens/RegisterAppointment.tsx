import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Stepper } from "@/shared/components/Stepper";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { fonts } from "@/shared/theme/constants/fonts";

import { isSlotTaken, scheduleAppointment } from "../api/appointments";
import { payAppointment } from "../api/payment";

import { StepConfirmation } from "../components/steps/StepConfirmation";
import { StepPayment } from "../components/steps/StepPayment";
import { StepSchedule } from "../components/steps/StepSchedule";
import { AppointmentSummary } from "../components/AppointmentSummaryCard";

import { useRegisterAppointmentForm } from "../hooks/useRegisterAppointmentForm";
import { ConsultationType } from "../types/appointment";
import { cardPaymentErrorKey, isPaymentOutcomeUnknown, tokenizeCard } from "../utils/cardPayment";

type StepKey = "schedule" | "payment" | "confirmation";

export const RegisterAppointmentScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("appointments");

  // o médico vem da tela de busca ou do detalhe
  const params = useLocalSearchParams<{
    doctorId?: string;
    doctorName?: string;
    doctorSpecialty?: string;
    price?: string;
  }>();
  const doctorId = params.doctorId ?? "";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>();
  // depois de agendar, uma nova tentativa de pagamento não pode agendar de novo
  const [createdAppointmentId, setCreatedAppointmentId] = useState<number | undefined>();
  // a resposta do pagamento se perdeu: não dá para saber se foi cobrado, então não oferece nova tentativa
  const [outcomeUnknown, setOutcomeUnknown] = useState(false);

  const {
    currentStep,
    schedule,
    payment,
    errorsSchedule,
    errorsPayment,
    availability,
    availabilityStatus,
    setSchedule,
    setPayment,
    setErrorsSchedule,
    nextStep,
    prevStep,
    goToStep,
    reloadAvailability,
    validateCurrentStep,
  } = useRegisterAppointmentForm(t, doctorId);

  const isTelemedicine = schedule.consultationType === ConsultationType.TELEMEDICINE;

  const steps: { key: StepKey; label: string }[] = [
    { key: "schedule", label: t("appointment.steps.schedule") },
    ...(isTelemedicine
      ? [{ key: "payment" as StepKey, label: t("appointment.steps.payment") }]
      : []),
    { key: "confirmation", label: t("appointment.steps.confirmation") },
  ];

  const safeStep = Math.min(currentStep, steps.length - 1);
  const currentStepKey = steps[safeStep].key;
  const isLastStep = safeStep === steps.length - 1;

  const summary: AppointmentSummary | undefined = params.doctorName
    ? {
        doctorName: params.doctorName,
        doctorSpecialty: params.doctorSpecialty,
        date: schedule.selectedDate?.split("-").reverse().join("/"),
        time: schedule.selectedTime,
        consultationType: schedule.consultationType,
        // o preço é o da teleconsulta; a presencial é acertada no consultório
        price: isTelemedicine && params.price && Number.isFinite(Number(params.price)) ? Number(params.price) : undefined,
      }
    : undefined;

  const handleContinue = () => {
    if (isSubmitting) return;

    setSubmitError(undefined);

    if (!validateCurrentStep(currentStepKey)) return;

    if (isLastStep) {
      handleSubmit();
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    if (isSubmitting) return;

    setSubmitError(undefined);

    // a consulta já existe: mudar o horário agora criaria outra; o pagamento segue em Minhas Consultas
    if (createdAppointmentId !== undefined) {
      router.replace("/(appointment)/list");
    } else if (currentStep === 0) {
      router.back();
    } else {
      prevStep();
    }
  };

  // o pagamento só vale para teleconsulta
  const handleSubmit = async () => {
    if (!schedule.selectedDate || !schedule.selectedTime) return;

    setIsSubmitting(true);

    try {
      // 1) o cartão é tokenizado antes de reservar o horário: dado inválido não deixa consulta pendente
      const card = isTelemedicine ? await tokenizeCard(payment) : undefined;

      // 2) o horário, uma única vez
      let appointmentId = createdAppointmentId;

      if (appointmentId === undefined) {
        const output = await scheduleAppointment({
          doctorId,
          date: schedule.selectedDate,
          time: schedule.selectedTime,
          consultationType: schedule.consultationType,
        });

        appointmentId = output.appointmentId;
        setCreatedAppointmentId(appointmentId);
      }

      // 3) a reserva no cartão; o valor só é cobrado quando o médico confirmar
      if (card) {
        await payAppointment(appointmentId, {
          token: card.token,
          paymentMethodId: card.brand,
          installments: Number.parseInt(payment.installments, 10) || 1,
        });
      }

      router.replace("/(appointment)/list");
    } catch (error) {
      if (isSlotTaken(error)) {
        reloadAvailability();
        setErrorsSchedule({ selectedTime: t("appointment.errors.slotTaken") });
        goToStep(0);
        return;
      }

      setOutcomeUnknown(isPaymentOutcomeUnknown(error));
      setSubmitError(t(cardPaymentErrorKey(error)));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!doctorId) {
    return (
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: theme.surfaceAlt }}
      >
        <Text
          className="text-lg text-center"
          style={{ color: theme.textPrimary, fontFamily: fonts.headingSemiBold }}
        >
          {t("appointment.errors.missingDoctor")}
        </Text>
        <View className="mt-4 w-full max-w-xs">
          <Button title={t("appointment.actions.back")} onPress={() => router.back()} variant="secondary" />
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ backgroundColor: theme.surfaceAlt }}
    >
      <View className="px-4 pt-12 pb-2" style={{ backgroundColor: theme.surface }}>
        <Text
          className="text-xl text-center mb-4"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("appointment.title")}
        </Text>

        {!!params.doctorName && currentStepKey !== "payment" && (
          <Text
            className="text-sm text-center mb-4 -mt-2"
            style={{ color: theme.textSecondary, fontFamily: fonts.body }}
          >
            {params.doctorName}
          </Text>
        )}

        <Stepper steps={steps} currentStep={safeStep} />
      </View>

      <ScrollView className="flex-1 px-4 pt-6" style={{ backgroundColor: theme.surface }}>
        {currentStepKey === "schedule" && (
          <StepSchedule
            data={schedule}
            onChange={setSchedule}
            errors={errorsSchedule}
            availability={availability}
            availabilityStatus={availabilityStatus}
            onRetry={reloadAvailability}
          />
        )}

        {currentStepKey === "payment" && (
          <StepPayment
            data={payment}
            onChange={setPayment}
            errors={errorsPayment}
            summary={summary}
          />
        )}

        {currentStepKey === "confirmation" && (
          <StepConfirmation
            summary={
              summary && {
                ...summary,
                cardLastDigits: isTelemedicine ? payment.cardNumber.replace(/\D/g, "").slice(-4) : undefined,
              }
            }
          />
        )}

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
                ? t(isTelemedicine ? "appointment.actions.processingPayment" : "appointment.actions.scheduling")
                : isLastStep
                  ? t("appointment.actions.confirm")
                  : t("appointment.actions.continue")
          }
          onPress={outcomeUnknown ? () => router.replace("/(appointment)/list") : handleContinue}
          loading={isSubmitting}
        />

        <Pressable className="items-center mt-3 py-2" onPress={handleBack} disabled={isSubmitting}>
          <Text className="text-sm" style={{ color: theme.textSecondary }}>
            {t("appointment.actions.back")}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};
