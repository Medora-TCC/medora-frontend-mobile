import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Stepper } from "@/shared/components/Stepper";
import { useRouter } from "expo-router";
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

import { DEMO_DOCTOR_ID } from "@/shared/demo/seed";
import { fonts } from "@/shared/theme/constants/fonts";

import { isSlotTaken, scheduleAppointment } from "../api/appointments";

import { StepConfirmation } from "../components/steps/StepConfirmation";
import { StepPayment } from "../components/steps/StepPayment";
import { StepSchedule } from "../components/steps/StepSchedule";

import { useRegisterAppointmentForm } from "../hooks/useRegisterAppointmentForm";
import { ConsultationType } from "../types/appointment";

type StepKey = "schedule" | "payment" | "confirmation";

export const RegisterAppointmentScreen = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation("appointments");

  // TODO: usar o doctorId que vem da tela do médico quando existir listagem real.
  const doctorId = DEMO_DOCTOR_ID;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>();

  const {
    currentStep,
    schedule,
    payment,
    confirmation,
    errorsSchedule,
    errorsPayment,
    availability,
    availabilityStatus,
    setSchedule,
    setPayment,
    setConfirmation,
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
    setSubmitError(undefined);

    if (currentStep === 0) {
      router.back();
    } else {
      prevStep();
    }
  };

  // pagamento e lembrete ainda não existem no backend: só o horário é enviado
  const handleSubmit = async () => {
    if (!schedule.selectedDate || !schedule.selectedTime) return;

    setIsSubmitting(true);

    try {
      await scheduleAppointment({
        doctorId,
        date: schedule.selectedDate,
        time: schedule.selectedTime,
        consultationType: schedule.consultationType,
      });

      router.replace("/(appointment)/list");
    } catch (error) {
      if (isSlotTaken(error)) {
        reloadAvailability();
        setErrorsSchedule({ selectedTime: t("appointment.errors.slotTaken") });
        goToStep(0);
        return;
      }

      setSubmitError(t("appointment.errors.submit"));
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
      <View className="px-4 pt-4 pb-2" style={{ backgroundColor: theme.surface }}>
        <Text
          className="text-xl text-center mb-4"
          style={{ color: theme.textPrimary, fontFamily: fonts.heading }}
        >
          {t("appointment.title")}
        </Text>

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
          />
        )}

        {currentStepKey === "confirmation" && (
          <StepConfirmation data={confirmation} onChange={setConfirmation} />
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
            isLastStep
              ? t("appointment.actions.confirm")
              : t("appointment.actions.continue")
          }
          onPress={handleContinue}
          disabled={isSubmitting}
        />

        <Pressable className="items-center mt-3 py-2" onPress={handleBack}>
          <Text className="text-sm" style={{ color: theme.textSecondary }}>
            {t("appointment.actions.back")}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};
