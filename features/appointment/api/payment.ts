import { ApiError, request } from "@/shared/api/http";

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

export type PaymentFailure =
  // 422: o cartão foi recusado
  | "declined"
  // 409: a consulta não está aguardando pagamento (já paga, cancelada...)
  | "notPayable"
  // 404: a consulta não existe ou não é do paciente
  | "notFound"
  // 400: dados rejeitados pela API
  | "invalid"
  // timeout, rede ou erro do servidor: não dá para saber se a cobrança foi feita
  | "uncertain";

export class PaymentError extends Error {
  readonly reason: PaymentFailure;

  constructor(reason: PaymentFailure) {
    super(reason);
    this.name = "PaymentError";
    this.reason = reason;
  }
}

const toFailure = (error: unknown): PaymentFailure => {
  if (!(error instanceof ApiError)) return "uncertain";

  switch (error.status) {
    case 422:
      return "declined";
    case 409:
      return "notPayable";
    case 404:
      return "notFound";
    case 400:
      return "invalid";
    default:
      return "uncertain";
  }
};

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
