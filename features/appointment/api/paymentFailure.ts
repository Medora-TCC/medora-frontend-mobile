export type PaymentFailure =
  // 422: o cartão foi recusado
  | "declined"
  // o serviço de pagamento (Mercado Pago) está fora do ar ou instável: nada foi cobrado, pode tentar de novo
  | "unavailable"
  // 409: a consulta não está aguardando pagamento (já paga, cancelada...)
  | "notPayable"
  // 404: a consulta não existe ou não é do paciente
  | "notFound"
  // 400: dados rejeitados pela API
  | "invalid"
  // timeout, rede ou erro do servidor: não dá para saber se a cobrança foi feita
  | "uncertain";

// O backend responde 422 tanto para cartão recusado quanto para falha do gateway; o motivo técnico
// vem em "Motivo". Falha do gateway (não é culpa do cartão): sem resposta, 5xx, 429 ou credencial nossa
// recusada (401/403).
const GATEWAY_DOWN = /gateway is unavailable|gateway error \((5\d\d|429|401|403)\)/i;

const reasonOf = (body: unknown): string => {
  const reason = (body as { Motivo?: unknown } | null)?.Motivo;

  return typeof reason === "string" ? reason : "";
};

/**
 * Traduz a resposta de erro do endpoint de pagamento no que o paciente precisa saber.
 */
export function classifyPaymentFailure(status: number, body: unknown): PaymentFailure {
  switch (status) {
    case 422:
      return GATEWAY_DOWN.test(reasonOf(body)) ? "unavailable" : "declined";
    case 503:
      return "unavailable";
    case 409:
      return "notPayable";
    case 404:
      return "notFound";
    case 400:
      return "invalid";
    default:
      return "uncertain";
  }
}
