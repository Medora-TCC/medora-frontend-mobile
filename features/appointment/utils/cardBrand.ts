// Identificadores de bandeira que o Mercado Pago espera em payment_method.id.
export type CardBrand = "visa" | "master" | "amex" | "elo" | "hipercard";

// Faixas de BIN (6 primeiros dígitos) da Elo, que se sobrepõem às de Visa e Mastercard.
const ELO_BIN_RANGES: readonly (readonly [number, number])[] = [
  [401178, 401179],
  [431274, 431274],
  [438935, 438935],
  [451416, 451416],
  [457393, 457393],
  [457631, 457632],
  [504175, 504175],
  [506699, 506778],
  [509000, 509999],
  [627780, 627780],
  [636297, 636297],
  [636368, 636368],
  [650031, 650033],
  [650035, 650051],
  [650405, 650439],
  [650485, 650538],
  [650541, 650598],
  [650700, 650718],
  [650720, 650727],
  [650901, 650978],
  [651652, 651679],
  [655000, 655019],
  [655021, 655058],
];

const isElo = (digits: string): boolean => {
  if (digits.length < 6) return false;

  const bin = Number.parseInt(digits.slice(0, 6), 10);

  return ELO_BIN_RANGES.some(([from, to]) => bin >= from && bin <= to);
};

const isMastercard = (digits: string): boolean => {
  const two = Number.parseInt(digits.slice(0, 2), 10);
  if (two >= 51 && two <= 55) return true;

  if (digits.length < 4) return false;

  const four = Number.parseInt(digits.slice(0, 4), 10);

  return four >= 2221 && four <= 2720;
};

/**
 * Descobre a bandeira pelos primeiros dígitos do cartão.
 * Devolve undefined quando a numeração não é de nenhuma bandeira aceita.
 */
export const detectCardBrand = (cardNumber: string): CardBrand | undefined => {
  const digits = cardNumber.replaceAll(/\D/g, "");

  if (/^3[47]/.test(digits)) return "amex";
  if (/^(606282|3841)/.test(digits)) return "hipercard";
  if (isElo(digits)) return "elo";
  if (isMastercard(digits)) return "master";
  if (digits.startsWith("4")) return "visa";

  return undefined;
};
