import {
  AppointmentPaymentData,
  AppointmentScheduleData,
  ConsultationType,
} from "@/features/appointment/types/appointment";
import { PaymentMethod } from "@/shared/types/payment";

export const DEMO_REGISTER = {
  personalData: {
    fullName: "Ana Carolina Souza",
    cpf: "529.982.247-25",
    birthDate: "15/05/1995",
    telephone: "(41) 99876-5432",
    sex: "Female" as const,
    race: "Brown" as const,
  },
  address: {
    zipCode: "80010-000",
    street: "Rua XV de Novembro",
    number: "1234",
    neighborhood: "Centro",
    city: "Curitiba",
    state: "PR",
  },
  access: {
    email: "ana.souza@email.com",
    password: "SenhaForte@123",
    confirmPassword: "SenhaForte@123",
    healthInsurance: "Unimed",
    acceptedTerms: true,
  },
};

export const DEMO_DOCTOR_ID = "11111111-1111-1111-1111-111111111111";

export const DEMO_SCHEDULE: AppointmentScheduleData = {
  consultationType: ConsultationType.IN_PERSON,
};

export const DEMO_PAYMENT: AppointmentPaymentData = {
  paymentMethod: PaymentMethod.CARD,
  cardNumber: "4111 1111 1111 1111",
  cardHolder: "ANA CAROLINA SOUZA",
  expirationDate: "12/30",
  cvv: "123",
  installments: "1",
};
