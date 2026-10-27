import { CardTokenError, createCardToken } from "../api/cardToken";
import { PaymentError } from "../api/payment";
import { AppointmentPaymentData } from "../types/appointment";
import { CardBrand, detectCardBrand } from "./cardBrand";

export type TokenizedCard = {
  token: string;
  brand: CardBrand;
};

/**
 * Troca os dados digitados por um token de uso único e descobre a bandeira.
 * O token vale para um único pagamento: numa nova tentativa, tokenize de novo.
 */
export async function tokenizeCard(payment: AppointmentPaymentData): Promise<TokenizedCard> {
  const brand = detectCardBrand(payment.cardNumber);

  if (!brand) throw new CardTokenError("invalidCard");

  const token = await createCardToken({
    cardNumber: payment.cardNumber,
    cardHolder: payment.cardHolder,
    expirationDate: payment.expirationDate,
    cvv: payment.cvv,
    cpf: payment.cardholderCpf,
  });

  return { token, brand };
}

/**
 * Chave de tradução (namespace "appointments") da mensagem que explica a falha ao paciente.
 */
export const cardPaymentErrorKey = (error: unknown): string => {
  if (error instanceof CardTokenError) {
    switch (error.reason) {
      case "invalidCard":
        return "appointment.errors.cardRejected";
      case "network":
        // o Mercado Pago não respondeu ou deu erro: o serviço está fora do ar ou o aparelho sem internet
        return "appointment.errors.paymentUnavailable";
      default:
        // notConfigured: falta a Public Key no app (problema de configuração, não do paciente)
        return "appointment.errors.cardUnavailable";
    }
  }

  if (error instanceof PaymentError) {
    switch (error.reason) {
      case "declined":
        return "appointment.errors.paymentDeclined";
      case "unavailable":
        return "appointment.errors.paymentUnavailable";
      case "notPayable":
        return "appointment.errors.paymentNotPayable";
      case "notFound":
        return "appointment.errors.paymentNotFound";
      case "invalid":
        return "appointment.errors.paymentInvalid";
      case "uncertain":
        return "appointment.errors.paymentUncertain";
    }
  }

  return "appointment.errors.submit";
};

// Nas falhas "uncertain" o servidor pode ter concluído a reserva: o paciente deve conferir Minhas Consultas
// antes de tentar de novo, para não pagar duas vezes.
export const isPaymentOutcomeUnknown = (error: unknown): boolean =>
  error instanceof PaymentError && error.reason === "uncertain";
