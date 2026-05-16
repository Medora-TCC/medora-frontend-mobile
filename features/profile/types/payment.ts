import { PaymentMethod } from "@/shared/types/payment";

export { PaymentMethod };

export enum PaymentStatus {
  PAID = "PAID",
  PENDING = "PENDING",
  REFUNDED = "REFUNDED",
  FAILED = "FAILED",
}

export type Payment = {
  id: string;
  date: string;
  doctorName: string;
  specialty: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
};
