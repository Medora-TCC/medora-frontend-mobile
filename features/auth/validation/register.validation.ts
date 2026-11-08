import { evaluatePassword } from "@/shared/auth/passwordPolicy";
import { isValidCPF } from "@/shared/validators/isValidCPF";
import { StepAccess } from "../register/components/steps/StepAccess";
import { StepPersonalData } from "../register/components/steps/StepPersonalData";

const PASSWORD_CLASSES = [/[A-Z]/, /[a-z]/, /\d/, /[^a-zA-Z0-9]/];

export const validateAccess = (data: StepAccess, t: (key: string) => string) => {
  const errors: Record<string, string> = {};

  if (!data.email) {
    errors.email = t("register.errors.required");
  } else if (!/^\S+@\S+\.\S+$/.test(data.email)) {
    errors.email = t("register.errors.invalidEmail");
  }

  if (!data.password) {
    errors.password = t("register.errors.required");
  } else {
    const result = evaluatePassword(data.password);
    if (result.errors.includes("too_short")) {
      errors.password = t("register.errors.passwordTooShort");
    } else if (result.errors.includes("too_long")) {
      errors.password = t("register.errors.passwordTooLong");
    } else if (result.errors.includes("control_chars")) {
      errors.password = t("register.errors.passwordInvalidChars");
    } else if (!PASSWORD_CLASSES.every((pattern) => pattern.test(data.password))) {
      errors.password = t("register.errors.passwordComposition");
    }
  }

  if (!data.confirmPassword) {
    errors.confirmPassword = t("register.errors.required");
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = t("register.errors.passwordMismatch");
  }

  if (!data.acceptedTerms) {
    errors.acceptedTerms = t("register.errors.mustAcceptTerms");
  }

  return errors;
}

export const validateStep1 = (data: StepPersonalData, t: (key: string) => string) => {
  const errors: Record<string, string> = {};

  if (!data.fullName) {
    errors.fullName = t("register.errors.required");
  }

  if (!data.cpf) {
    errors.cpf = t("register.errors.required");
  } else if (!isValidCPF(data.cpf)) {
    errors.cpf = t("register.errors.invalidCPF");
  }

  if (!data.birthDate) {
    errors.birthDate = t("register.errors.required");
  } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(data.birthDate)) {
    errors.birthDate = t("register.errors.invalidDate");
  }

  if (!data.telephone) {
    errors.telephone = t("register.errors.required");
  } else if (data.telephone.replaceAll(/\D/g, "").length < 10) {
    errors.telephone = t("register.errors.invalidPhone");
  }

  if (!data.sex) {
    errors.sex = t("register.errors.required");
  }

  if (!data.race) {
    errors.race = t("register.errors.required");
  }

  return errors;
};