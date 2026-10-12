import { useState } from "react";
import type { StepPersonalData } from "../components/steps/StepPersonalData";
import { validateStep1, validateStep3 } from "../../validation/register.validation";

export const useRegisterForm = (t: (key: string) => string) => {
  const [currentStep, setCurrentStep] = useState(0);

  const [personalData, setPersonalData] = useState<StepPersonalData>({
    fullName: "",
    cpf: "",
    birthDate: "",
    telephone: "",
  });

  const [address, setAddress] = useState({
    zipCode: "",
    street: "",
    number: "",
    neighborhood: "",
    city: "",
    state: "",
  });

  const [access, setAccess] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    healthInsurance: "",
    acceptedTerms: false,
  });

  const [errorsStep1, setErrorsStep1] = useState<Record<string, string>>({});
  const [errorsStep3, setErrorsStep3] = useState<Record<string, string>>({});

  const handleBlurStep1 = (field: keyof typeof personalData) => {
    const validation = validateStep1(personalData, t);

    setErrorsStep1((prev) => ({
      ...prev,
      [field]: validation[field] || "",
    }));
  };

  const validateCurrentStep = () => {
    if (currentStep === 0) {
      const validation = validateStep1(personalData, t);

      if (Object.keys(validation).length > 0) {
        setErrorsStep1(validation);
        return false;
      }
    }

  if (currentStep === 2) {
    const validation = validateStep3(access, t);
  
    setErrorsStep3(validation);
  
    if (Object.keys(validation).length > 0) return false;
  }

    return true;
  };

  const nextStep = () => { setCurrentStep((prev) => prev + 1); };

  const prevStep = () => { setCurrentStep((prev) => prev - 1); };

  return {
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
  };
};