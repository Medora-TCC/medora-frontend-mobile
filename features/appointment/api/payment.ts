import { ApiError, request } from "@/shared/api/http";
import { classifyPaymentFailure, PaymentFailure } from "./paymentFailure";

// O servidor ainda pode concluir o pagamento depois que o app desiste de esperar:
// com um timeout curto, o paciente veria erro numa cobrança que deu certo.
const PAYMENT_TIMEOUT_MS = 30_000;

export interface PayAppointmentInput {
  // token de uso único gerado por createCardToken
  token: string;
  // bandeira, no formato do Mercado Pago (visa, master...)
  paymentMethodId: string;
  installments: number;
}

export class PaymentError extends Error {
  readonly reason: PaymentFailure;

  constructor(reason: PaymentFailure) {
    super(reason);
    this.name = "PaymentError";
    this.reason = reason;
  }
}

const toFailure = (error: unknown): PaymentFailure =>
  error instanceof ApiError ? classifyPaymentFailure(error.status, error.body) : "uncertain";

/**
 * Autoriza o pagamento de uma teleconsulta. O valor e o e-mail do pagador não são enviados:
 * o servidor os define. A cobrança só é efetivada quando o médico confirma.
 */
export async function payAppointment(appointmentId: number | string, input: PayAppointmentInput): Promise<void> {
  try {
    await request<void>(`/api/appointments/${appointmentId}/payment`, {
      method: "POST",
      body: input,
      timeoutMs: PAYMENT_TIMEOUT_MS,
    });
  } catch (error) {
    throw new PaymentError(toFailure(error));
  }
}
