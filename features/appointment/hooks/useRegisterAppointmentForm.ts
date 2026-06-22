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

import { DEMO_SCHEDULE, DEMO_PAYMENT } from "@/shared/demo/seed"; // DEMO: pré-preenchido p/ vídeo — reverter/gate depois

const AVAILABLE_TIME_SLOTS = ["08:00", "09:20", "10:40", "14:00"];

export const useRegisterAppointmentForm = (t: (key: string) => string) => {
  const [currentStep, setCurrentStep] = useState(0);

  // DEMO: states iniciam com os dados-semente (reverter depois do vídeo)
  const [schedule, setSchedule] = useState<AppointmentScheduleData>({ ...DEMO_SCHEDULE });

  const [payment, setPayment] = useState<AppointmentPaymentData>({ ...DEMO_PAYMENT });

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
