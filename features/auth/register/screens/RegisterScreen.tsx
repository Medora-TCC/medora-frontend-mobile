import { KeyboardScroll } from "@/shared/components/KeyboardScroll";
import { registerErrorMessage, registerPatient } from "@/features/auth/api/register";
import { useTheme } from "@/providers/ThemeProvider";
import { ApiError } from "@/shared/api/http";
import { Button } from "@/shared/components/Button";
import { Stepper } from "@/shared/components/Stepper";
import { ScreenFooter } from "@/shared/components/ScreenFooter";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { BackHandler, Pressable, Text, View } from "react-native";

import { StepAccess } from "../components/steps/StepAccess";
import { StepPersonalData } from "../components/steps/StepPersonalData";
import { useRegisterForm } from "../hooks/useRegisterForm";

export const RegisterScreen = () => {
  const router = useRouter();
  const theme = useTheme();
  const { t } = useTranslation("auth");

  const {
    currentStep,
    personalData,
    access,
    errorsStep1,
    errorsAccess,
    setPersonalData,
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
      // o login abre o cadastro trocando de tela: sem tela anterior, volta para o login
      if (router.canGoBack()) router.back();
      else router.replace("/login");
    } else {
      prevStep();
    }
  };
  // o voltar do Android segue o mesmo caminho do botão da tela (passo anterior ou login)
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      handleBack();
      return true;
    });
    return () => subscription.remove();
  });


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
    <View className="flex-1" style={{ backgroundColor: theme.surfaceAlt }}>
      <ScreenHeader title={t("register.title")} onBack={handleBack} />

      <View className="px-4 pt-3 pb-2" style={{ backgroundColor: theme.surface }}>
        <Stepper steps={steps} currentStep={currentStep} />
      </View>

      <KeyboardScroll
        style={{ backgroundColor: theme.surface }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 24 }}
      >
        {currentStep === 0 && (<StepPersonalData data={personalData} onChange={setPersonalData} errors={errorsStep1} onBlurField={handleBlurStep1}/>)}

        {currentStep === 1 && (<StepAccess data={access} onChange={setAccess} errors={errorsAccess}/>)}

        <View className="h-24" />
      </KeyboardScroll>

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
          title={isLastStep ? t("register.actions.createAccount") : t("register.actions.continue")}
          onPress={handleContinue}
          disabled={isSubmitting} loading={isSubmitting}/>

        <Pressable className="items-center mt-3 py-2" onPress={handleBack}>
          <Text className="text-sm" style={{ color: theme.textSecondary }}>
            {t("register.actions.back")}
          </Text>
        </Pressable>
      </ScreenFooter>
    </View>
  );
};