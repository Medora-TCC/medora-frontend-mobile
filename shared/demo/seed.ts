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
    password: "SenhaForte123",
    confirmPassword: "SenhaForte123",
    healthInsurance: "Unimed",
    acceptedTerms: true,
  },
};

export const DEMO_VERIFICATION_CODE = "123456";

export const DEMO_SCHEDULE: AppointmentScheduleData = {
  consultationType: ConsultationType.TELEMEDICINE,
  selectedTime: "09:20",
};

export const DEMO_PAYMENT: AppointmentPaymentData = {
  paymentMethod: PaymentMethod.CARD,
  cardNumber: "4111 1111 1111 1111",
  cardHolder: "ANA CAROLINA SOUZA",
  expirationDate: "12/30",
  cvv: "123",
  installments: "1",
};
