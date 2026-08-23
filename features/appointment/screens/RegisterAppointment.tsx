import { useTheme } from "@/providers/ThemeProvider";
import { Button } from "@/shared/components/Button";
import { Stepper } from "@/shared/components/Stepper";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { measure } from "@/shared/perf/measure";
import { fonts } from "@/shared/theme/constants/fonts";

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

  const {
    currentStep,
    schedule,
    payment,
    confirmation,
    errorsSchedule,
    errorsPayment,
    availableTimeSlots,
    setSchedule,
    setPayment,
    setConfirmation,
    nextStep,
    prevStep,
    validateCurrentStep,
  } = useRegisterAppointmentForm(t);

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
    if (!validateCurrentStep(currentStepKey)) return;

    if (isLastStep) {
      handleSubmit();
    } else {
      nextStep();
    }
  };

  const handleBack = () => {
    if (currentStep === 0) {
      router.back();
    } else {
      prevStep();
    }
  };

  // TODO: API BACKEND
  const handleSubmit = async () => {
    await measure("appointments.confirm", async () => {
      console.log({ schedule, payment, confirmation });
    });
    // DEMO: segue p/ a lista de consultas (reverter/gate depois do vídeo)
    router.replace("/(appointment)/list");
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
            availableSlots={availableTimeSlots}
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
        <Button
          title={
            isLastStep
              ? t("appointment.actions.confirm")
              : t("appointment.actions.continue")
          }
          onPress={handleContinue}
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
