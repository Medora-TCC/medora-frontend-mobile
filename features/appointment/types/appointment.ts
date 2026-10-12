import { PaymentMethod } from "@/shared/types/payment";

export enum ConsultationType {
  IN_PERSON = "IN_PERSON",
  TELEMEDICINE = "TELEMEDICINE",
}

export type AppointmentScheduleData = {
  consultationType: ConsultationType;
  selectedDate?: string;
  selectedTime?: string;
};

export type AppointmentPaymentData = {
  paymentMethod: PaymentMethod;

  cardNumber: string;
  cardHolder: string;
  // CPF do titular: o Mercado Pago exige para tokenizar o cartão
  cardholderCpf: string;
  expirationDate: string;
  cvv: string;

  installments: string;
};

export type AppointmentConfirmationData = {
  enableReminder: boolean;
};

export type RegisterAppointmentForm = {
  schedule: AppointmentScheduleData;
  payment: AppointmentPaymentData;
  confirmation: AppointmentConfirmationData;
};
