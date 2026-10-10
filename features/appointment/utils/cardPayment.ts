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
    return error.reason === "invalidCard"
      ? "appointment.errors.cardRejected"
      : "appointment.errors.cardUnavailable";
  }

  if (error instanceof PaymentError) {
    switch (error.reason) {
      case "declined":
        return "appointment.errors.paymentDeclined";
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
