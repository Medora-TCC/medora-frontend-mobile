import {
  isValidCardNumber,
  isValidCVV,
  isValidExpiration,
} from "@/shared/validators/isValidCard";

import { PaymentMethod } from "@/shared/types/payment";
import { detectCardBrand } from "../utils/cardBrand";
import { isValidCPF } from "@/shared/validators/isValidCPF";

import {
  AppointmentPaymentData,
  AppointmentScheduleData,
} from "../types/appointment";

export const validateSchedule = (
  data: AppointmentScheduleData,
  t: (key: string) => string,
) => {
  const errors: Record<string, string> = {};

  if (!data.selectedDate || !data.selectedTime) {
    errors.selectedTime = t("appointment.errors.selectTime");
  }

  return errors;
};

export const validatePayment = (
  data: AppointmentPaymentData,
  t: (key: string) => string,
) => {
  const errors: Record<string, string> = {};

  if (data.paymentMethod !== PaymentMethod.CARD) return errors;

  if (!data.cardNumber) {
    errors.cardNumber = t("appointment.errors.required");
  } else if (!isValidCardNumber(data.cardNumber) || !detectCardBrand(data.cardNumber)) {
    errors.cardNumber = t("appointment.errors.invalidCard");
  }

  if (!data.cardHolder) {
    errors.cardHolder = t("appointment.errors.required");
  } else if (data.cardHolder.trim().length < 3) {
    errors.cardHolder = t("appointment.errors.invalidCardHolder");
  }

  if (!data.cardholderCpf) {
    errors.cardholderCpf = t("appointment.errors.required");
  } else if (!isValidCPF(data.cardholderCpf)) {
    errors.cardholderCpf = t("appointment.errors.invalidCpf");
  }

  if (!data.expirationDate) {
    errors.expirationDate = t("appointment.errors.required");
  } else if (!isValidExpiration(data.expirationDate)) {
    errors.expirationDate = t("appointment.errors.invalidExpiration");
  }

  if (!data.cvv) {
    errors.cvv = t("appointment.errors.required");
  } else if (!isValidCVV(data.cvv)) {
    errors.cvv = t("appointment.errors.invalidCVV");
  }

  return errors;
};
