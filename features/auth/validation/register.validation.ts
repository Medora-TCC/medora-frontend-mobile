import { isValidCPF } from "@/shared/validators/isValidCPF";
import { StepAccess } from "../presentation/components/steps/StepAccess";
import { StepPersonalData } from "../presentation/components/steps/StepPersonalData";

export const validateStep3 = (data: StepAccess, t: (key: string) => string) => {
  const errors: Record<string, string> = {};

  if (!data.email) {
    errors.email = t("errors.required");
  } else if (!/^\S+@\S+\.\S+$/.test(data.email)) {
    errors.email = t("errors.invalidEmail");
  }

  if (!data.password) {
    errors.password = t("errors.required");
  } else if (data.password.length < 6) {
    errors.password = t("errors.passwordTooShort");
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = t("errors.required");
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = t("errors.passwordMismatch");
  }

  if (!data.acceptedTerms) {
    errors.acceptedTerms = t("errors.mustAcceptTerms");
  }

  return errors;
}

export const validateStep1 = (data: StepPersonalData, t: (key: string) => string) => {
  const errors: Record<string, string> = {};

  if (!data.fullName) {
    errors.fullName = t("errors.required");
  }

  if (!data.cpf) {
    errors.cpf = t("errors.required");
  } else if (!isValidCPF(data.cpf)) {
    errors.cpf = t("errors.invalidCPF");
  }

  if (!data.birthDate) {
    errors.birthDate = t("errors.required");
  } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data.birthDate)) {
    errors.birthDate = t("errors.invalidDate");
  }

  if (!data.telephone) {
    errors.telephone = t("errors.required");
  } else if (data.telephone.replaceAll(/\D/g, "").length < 10) {
    errors.telephone = t("errors.invalidPhone");
  }

  return errors;
};