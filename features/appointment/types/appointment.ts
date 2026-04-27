export enum ConsultationType {
  IN_PERSON = "IN_PERSON",
  TELEMEDICINE = "TELEMEDICINE",
}

export enum PaymentMethod {
  CARD = "CARD",
  PIX = "PIX",
}

export type AppointmentScheduleData = {
  consultationType: ConsultationType;
  selectedTime?: string;
};

export type AppointmentPaymentData = {
  paymentMethod: PaymentMethod;

  cardNumber: string;
  cardHolder: string;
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
