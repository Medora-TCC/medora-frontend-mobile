import { useState } from "react";

import {
  validatePayment,
  validateSchedule,
} from "../validation/appointment.validation";

import { PaymentMethod } from "@/shared/types/payment";

import {
  AppointmentConfirmationData,
  AppointmentPaymentData,
  AppointmentScheduleData,
  ConsultationType,
} from "../types/appointment";

const AVAILABLE_TIME_SLOTS = ["08:00", "09:20", "10:40", "14:00"];

export const useRegisterAppointmentForm = (t: (key: string) => string) => {
  const [currentStep, setCurrentStep] = useState(0);

  const [schedule, setSchedule] = useState<AppointmentScheduleData>({
    consultationType: ConsultationType.IN_PERSON,
    selectedTime: undefined,
  });

  const [payment, setPayment] = useState<AppointmentPaymentData>({
    paymentMethod: PaymentMethod.CARD,
    cardNumber: "",
    cardHolder: "",
    expirationDate: "",
    cvv: "",
    installments: "1",
  });

  const [confirmation, setConfirmation] = useState<AppointmentConfirmationData>({
    enableReminder: true,
  });

  const [errorsSchedule, setErrorsSchedule] = useState<Record<string, string>>({});
  const [errorsPayment, setErrorsPayment] = useState<Record<string, string>>({});

  const validateCurrentStep = (stepKey: "schedule" | "payment" | "confirmation") => {
    if (stepKey === "schedule") {
      const errors = validateSchedule(schedule, t);
      setErrorsSchedule(errors);
      if (Object.keys(errors).length > 0) return false;
    }

    if (stepKey === "payment") {
      const errors = validatePayment(payment, t);
      setErrorsPayment(errors);
      if (Object.keys(errors).length > 0) return false;
    }

    return true;
  };

  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => prev - 1);

  return {
    currentStep,
    schedule,
    payment,
    confirmation,
    errorsSchedule,
    errorsPayment,
    availableTimeSlots: AVAILABLE_TIME_SLOTS,

    setSchedule,
    setPayment,
    setConfirmation,

    nextStep,
    prevStep,

    validateCurrentStep,
  };
};
