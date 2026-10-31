import { registerErrorMessage, registerPatient } from "@/features/auth/api/register";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { Stepper } from "@/shared/components/Stepper";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { fonts } from "@/shared/theme/constants/fonts";
import { StepAccess } from "../components/steps/StepAccess";
import { StepAddress } from "../components/steps/StepAddress";
import { StepPersonalData } from "../components/steps/StepPersonalData";
import { useRegisterForm } from "../hooks/useRegisterForm";

export const RegisterScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const {
    currentStep,
    personalData,
    address,
    access,
    errorsStep1,
    errorsStep3,
    setPersonalData,
    setAddress,
    setAccess,
    handleBlurStep1,
    validateCurrentStep,
    nextStep,
    prevStep,
  } = useRegisterForm(t);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>();

  const steps = [
    { label: t("register.steps.personalData") },
    { label: t("register.steps.address") },
    { label: t("register.steps.access") },
  ];

  const isLastStep = currentStep === steps.length - 1;

  const handleContinue = () => {
    if (isSubmitting) return;

    setSubmitError(undefined);

    const isValid = validateCurrentStep();

    if (!isValid) return;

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

  // endereço e plano de saúde ainda não existem no cadastro do backend: não são enviados
  const handleSubmit = async () => {
    if (!personalData.sex || !personalData.race) return;

    const [day, month, year] = personalData.birthDate.split("/");
    const email = access.email.trim();

    setIsSubmitting(true);

    try {
      const { userId } = await registerPatient({
        fullName: personalData.fullName.trim(),
        cpf: personalData.cpf.replaceAll(/\D/g, ""),
        birthDate: `${year}-${month}-${day}`,
        phone: personalData.telephone.replaceAll(/\D/g, ""),
        sex: personalData.sex,
        race: personalData.race,
        email,
        password: access.password,
      });

      router.push({
        pathname: "/(auth)/email-verification",
        params: { email, userId, context: "register" },
      });
    } catch (error) {
      setSubmitError(
        registerErrorMessage(error) ??
          t(error instanceof ApiError ? "register.errors.submit" : "register.errors.network"),
      );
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
      <View className="flex px-4 pt-4 pb-2" style={{ backgroundColor: theme.surface }}>
        <Text className="text-xl text-center mb-4" style={{ color: theme.textPrimary, fontFamily: fonts.heading }}>
          {t("register.title")}
        </Text>

        <Stepper steps={steps} currentStep={currentStep} />
      </View>

      <ScrollView className="flex-1 px-4 pt-6" style={{ backgroundColor: theme.surface }}>
        {currentStep === 0 && (<StepPersonalData data={personalData} onChange={setPersonalData} errors={errorsStep1} onBlurField={handleBlurStep1}/>)}

        {currentStep === 1 && (<StepAddress data={address} onChange={setAddress} />)}

        {currentStep === 2 && (<StepAccess data={access} onChange={setAccess} errors={errorsStep3}/>)}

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
          title={isLastStep ? t("register.actions.createAccount") : t("register.actions.continue")}
          onPress={handleContinue}
          disabled={isSubmitting} loading={isSubmitting}/>

        <Pressable className="items-center mt-3 py-2" onPress={handleBack}>
          <Text className="text-sm" style={{ color: theme.textSecondary }}>
            {t("register.actions.back")}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};