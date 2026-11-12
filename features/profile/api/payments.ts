import { formatSpecialty } from "@/features/doctor/api/doctors";
import { request } from "@/shared/api/http";
import { Payment, PaymentMethod, PaymentStatus } from "../types/payment";

type ApiPaymentStatus = "Pending" | "Authorized" | "Captured" | "Cancelled" | "Refunded" | "Failed";

interface PatientPaymentOutput {
  paymentId: number;
  appointmentId: number;
  amount: number;
  status: ApiPaymentStatus;
  method: "CreditCard";
  cardBrand: string | null;
  cardLastFour: string | null;
  installments: number;
  createdAt: string;
  refundedAt: string | null;
  appointmentStartDateTime: string;
  doctorName: string;
  specialty: string | null;
}

interface GetPatientPaymentsOutput {
  items: PatientPaymentOutput[];
  page: number;
  pageSize: number;
  totalCount: number;
}

// Autorizado é o valor reservado no cartão enquanto o médico não confirma; para o paciente, ainda pendente.
// Cancelado é a reserva liberada sem cobrança (consulta recusada ou cancelada antes da captura).
const STATUS: Record<ApiPaymentStatus, PaymentStatus> = {
  Pending: PaymentStatus.PENDING,
  Authorized: PaymentStatus.PENDING,
  Captured: PaymentStatus.PAID,
  Cancelled: PaymentStatus.CANCELED,
  Refunded: PaymentStatus.REFUNDED,
  Failed: PaymentStatus.FAILED,
};

const PAGE_SIZE = 100;

const toPayment = (item: PatientPaymentOutput): Payment => ({
  id: String(item.paymentId),
  appointmentId: String(item.appointmentId),
  date: item.createdAt,
  doctorName: item.doctorName,
  specialty: item.specialty ? formatSpecialty(item.specialty) : undefined,
  amount: item.amount,
  currency: "BRL",
  method: PaymentMethod.CARD,
  cardBrand: item.cardBrand ?? undefined,
  cardLastFour: item.cardLastFour ?? undefined,
  installments: item.installments,
  status: STATUS[item.status] ?? PaymentStatus.PENDING,
});

/**
 * Pagamentos do paciente, do mais recente para o mais antigo. Uma consulta pode aparecer mais de uma vez
 * quando o primeiro cartão foi recusado e o paciente tentou de novo.
 */
export async function getMyPayments(): Promise<Payment[]> {
  const output = await request<GetPatientPaymentsOutput>("/api/Patient/me/payments", {
    query: { page: 1, pageSize: PAGE_SIZE },
  });

  return output.items.map(toPayment);
}
