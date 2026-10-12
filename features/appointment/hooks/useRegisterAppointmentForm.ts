import { useCallback, useEffect, useState } from "react";

import {
  validatePayment,
  validateSchedule,
} from "../validation/appointment.validation";

import {
  AVAILABILITY_WINDOW_DAYS,
  DayAvailability,
  getAvailabilityRange,
} from "@/features/doctor/api/availability";

import {
  AppointmentConfirmationData,
  AppointmentPaymentData,
  AppointmentScheduleData,
} from "../types/appointment";
import { addDays, toIsoDate } from "../utils/date";

import { DEMO_SCHEDULE } from "@/shared/demo/seed"; // DEMO: pré-preenchido p/ vídeo — reverter/gate depois
import { PaymentMethod } from "@/shared/types/payment";

export type AvailabilityStatus = "loading" | "ready" | "error";

// o cartão nunca vem preenchido: os dados são digitados a cada pagamento e descartados depois
export const EMPTY_PAYMENT: AppointmentPaymentData = {
  paymentMethod: PaymentMethod.CARD,
  cardNumber: "",
  cardHolder: "",
  cardholderCpf: "",
  expirationDate: "",
  cvv: "",
  installments: "1",
};

const upcomingOnly = (days: DayAvailability[], now: number): DayAvailability[] =>
  days
    .map((day) => ({ ...day, slots: day.slots.filter((slot) => Date.parse(slot.startDateTime) > now) }))
    .filter((day) => day.slots.length > 0);

const reconcileSelection = (
  schedule: AppointmentScheduleData,
  days: DayAvailability[],
): AppointmentScheduleData => {
  const day = days.find((candidate) => candidate.date === schedule.selectedDate) ?? days[0];

  if (!day) return { ...schedule, selectedDate: undefined, selectedTime: undefined };

  const timeStillFree =
    day.date === schedule.selectedDate && day.slots.some((slot) => slot.time === schedule.selectedTime);

  return {
    ...schedule,
    selectedDate: day.date,
    selectedTime: timeStillFree ? schedule.selectedTime : undefined,
  };
};

export const useRegisterAppointmentForm = (t: (key: string) => string, doctorId: string) => {
  const [currentStep, setCurrentStep] = useState(0);

  // DEMO: o horário inicia com o dado-semente (reverter depois do vídeo)
  const [schedule, setSchedule] = useState<AppointmentScheduleData>({ ...DEMO_SCHEDULE });

  const [payment, setPayment] = useState<AppointmentPaymentData>({ ...EMPTY_PAYMENT });

  const [confirmation, setConfirmation] = useState<AppointmentConfirmationData>({
    enableReminder: true,
  });

  const [errorsSchedule, setErrorsSchedule] = useState<Record<string, string>>({});
  const [errorsPayment, setErrorsPayment] = useState<Record<string, string>>({});

  const [availability, setAvailability] = useState<DayAvailability[]>([]);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>("loading");
  const [reloadKey, setReloadKey] = useState(0);

  const { consultationType } = schedule;

  useEffect(() => {
    if (!doctorId) {
      setAvailabilityStatus("error");
      return;
    }

    let active = true;

    const today = new Date();

    setAvailabilityStatus("loading");

    getAvailabilityRange(
      doctorId,
      toIsoDate(today),
      toIsoDate(addDays(today, AVAILABILITY_WINDOW_DAYS - 1)),
      consultationType,
    )
      .then((days) => {
        if (!active) return;

        const upcoming = upcomingOnly(days, Date.now());

        setAvailability(upcoming);
        setSchedule((prev) => reconcileSelection(prev, upcoming));
        setAvailabilityStatus("ready");
      })
      .catch(() => {
        if (active) setAvailabilityStatus("error");
      });

    return () => {
      active = false;
    };
  }, [doctorId, consultationType, reloadKey]);

  const reloadAvailability = useCallback(() => setReloadKey((key) => key + 1), []);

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
  const goToStep = (step: number) => setCurrentStep(step);

  return {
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
  };
};
