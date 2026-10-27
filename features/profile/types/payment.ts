import { PaymentMethod } from "@/shared/types/payment";

export { PaymentMethod };

export enum PaymentStatus {
  PAID = "PAID",
  PENDING = "PENDING",
  REFUNDED = "REFUNDED",
  CANCELED = "CANCELED",
  FAILED = "FAILED",
}

export type Payment = {
  id: string;
  appointmentId: string;
  // ISO, quando o pagamento foi feito
  date: string;
  doctorName: string;
  specialty?: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  cardBrand?: string;
  cardLastFour?: string;
  installments: number;
  status: PaymentStatus;
};
