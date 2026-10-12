// O cartão nunca passa pelo nosso backend: o app troca os dados por um token direto com o
// Mercado Pago (usando a Public Key, que é pública por natureza) e só o token segue para a API.
const MERCADO_PAGO_URL = "https://api.mercadopago.com";
const CARD_TOKEN_TIMEOUT_MS = 15_000;

export type CardTokenFailure = "notConfigured" | "invalidCard" | "network";

export class CardTokenError extends Error {
  readonly reason: CardTokenFailure;

  constructor(reason: CardTokenFailure) {
    super(reason);
    this.name = "CardTokenError";
    this.reason = reason;
  }
}

export type CardTokenInput = {
  cardNumber: string;
  cardHolder: string;
  // "MM/AA"
  expirationDate: string;
  cvv: string;
  cpf: string;
};

const onlyDigits = (value: string) => value.replaceAll(/\D/g, "");

// Só em desenvolvimento, e nunca com dados do cartão: ajuda a separar chave ausente, rede e recusa.
const debug = (message: string) => {
  if (__DEV__) console.warn(`[card-token] ${message}`);
};

/**
 * Gera o token de uso único do cartão. Nada do que é digitado é guardado nem registrado em log.
 */
export async function createCardToken(input: CardTokenInput): Promise<string> {
  const publicKey = process.env.EXPO_PUBLIC_MP_PUBLIC_KEY;

  if (!publicKey) {
    debug("EXPO_PUBLIC_MP_PUBLIC_KEY não está no bundle. Reinicie o Expo com: npx expo start -c");
    throw new CardTokenError("notConfigured");
  }

  const [month, year] = input.expirationDate.split("/");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CARD_TOKEN_TIMEOUT_MS);

  let response: Response;

  try {
    response = await fetch(`${MERCADO_PAGO_URL}/v1/card_tokens?public_key=${encodeURIComponent(publicKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        card_number: onlyDigits(input.cardNumber),
        security_code: onlyDigits(input.cvv),
        expiration_month: Number.parseInt(month, 10),
        expiration_year: 2000 + Number.parseInt(year, 10),
        cardholder: {
          name: input.cardHolder.trim(),
          identification: { type: "CPF", number: onlyDigits(input.cpf) },
        },
      }),
      signal: controller.signal,
    });
  } catch (error) {
    debug(`sem resposta do Mercado Pago (${error instanceof Error ? error.name : "erro"}). Confira a internet do aparelho.`);
    throw new CardTokenError("network");
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    debug(`o Mercado Pago respondeu HTTP ${response.status}`);
    // 4xx: dados do cartão recusados pelo Mercado Pago; qualquer outro erro é do lado deles
    throw new CardTokenError(response.status >= 400 && response.status < 500 ? "invalidCard" : "network");
  }

  const body = (await response.json().catch(() => null)) as { id?: string } | null;

  if (!body?.id) {
    debug("resposta do Mercado Pago sem o token");
    throw new CardTokenError("network");
  }

  return body.id;
}
