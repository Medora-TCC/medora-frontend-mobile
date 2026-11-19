import { useCallback, useEffect, useRef, useState } from "react";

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
  AppointmentPaymentData,
  AppointmentScheduleData,
  ConsultationType,
} from "../types/appointment";
import { addDays, toIsoDate } from "../utils/date";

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

// cartão de teste público do Mercado Pago (Mastercard); titular "APRO" faz o pagamento ser aprovado
const MP_TEST_CARD: AppointmentPaymentData = {
  ...EMPTY_PAYMENT,
  cardNumber: "5031 4332 1540 6351",
  cardHolder: "APRO",
  cardholderCpf: "123.456.789-09",
  expirationDate: "11/30",
  cvv: "123",
};

// só para testes: em desenvolvimento, ou no APK com EXPO_PUBLIC_TEST_CARD=true, o cartão já vem preenchido
const prefillTestCard = __DEV__ || process.env.EXPO_PUBLIC_TEST_CARD === "true";

export const initialPayment = (): AppointmentPaymentData => ({
  ...(prefillTestCard ? MP_TEST_CARD : EMPTY_PAYMENT),
});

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

  const [schedule, setSchedule] = useState<AppointmentScheduleData>({
    consultationType: ConsultationType.IN_PERSON,
  });

  const [payment, setPayment] = useState<AppointmentPaymentData>(initialPayment);

  const [errorsSchedule, setErrorsSchedule] = useState<Record<string, string>>({});
  const [errorsPayment, setErrorsPayment] = useState<Record<string, string>>({});

  const [availability, setAvailability] = useState<DayAvailability[]>([]);
  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>("loading");
  const [reloadKey, setReloadKey] = useState(0);
  // puxar para atualizar: os horários continuam na tela enquanto a lista nova chega
  const [refreshingAvailability, setRefreshingAvailability] = useState(false);
  const pulling = useRef(false);

  const { consultationType } = schedule;

  useEffect(() => {
    if (!doctorId) {
      setAvailabilityStatus("error");
      return;
    }

    let active = true;

    const today = new Date();

    if (!pulling.current) setAvailabilityStatus("loading");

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
        // falhou ao puxar: fica a lista que já estava na tela
        if (active && !pulling.current) setAvailabilityStatus("error");
      })
      .finally(() => {
        if (!active) return;
        pulling.current = false;
        setRefreshingAvailability(false);
      });

    return () => {
      active = false;
    };
  }, [doctorId, consultationType, reloadKey]);

  const reloadAvailability = useCallback(() => setReloadKey((key) => key + 1), []);

  const refreshAvailability = useCallback(() => {
    pulling.current = true;
    setRefreshingAvailability(true);
    setReloadKey((key) => key + 1);
  }, []);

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
    errorsSchedule,
    errorsPayment,
    availability,
    availabilityStatus,

    setSchedule,
    setPayment,
    setErrorsSchedule,

    nextStep,
    prevStep,
    goToStep,
    reloadAvailability,
    refreshAvailability,
    refreshingAvailability,

    validateCurrentStep,
  };
};
