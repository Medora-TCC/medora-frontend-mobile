import { clearRefreshToken, readRefreshToken, saveRefreshToken, } from "@/shared/auth/secureTokenStorage";
import { setLogoutReason } from "@/shared/auth/logoutReason";
import { getAccessToken, setAccessToken } from "@/shared/auth/tokenStore";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { resolveApiBaseUrl } from "./baseUrl";

// Com EXPO_PUBLIC_API_BASE_URL preenchida, ela vale. Vazia, em desenvolvimento o endereço é descoberto pelo
// servidor do Expo (ou pela página, na web), então o IP do computador não precisa ser editado a cada rede.
export const BASE_URL = resolveApiBaseUrl({
  configured: process.env.EXPO_PUBLIC_API_BASE_URL,
  port: process.env.EXPO_PUBLIC_API_PORT,
  isDev: __DEV__,
  webHostname: Platform.OS === "web" ? globalThis.location?.hostname : undefined,
  expoHostUri: Constants.expoConfig?.hostUri,
});

if (__DEV__) console.log(`[api] usando ${BASE_URL}`);

export const REFRESH_PATH = "/api/auth/refresh";

const OMIT_COOKIES = "omit" as const;

const REQUEST_TIMEOUT_MS = 10_000;

// Sem timeout, o fetch no Android (OkHttp) pode ficar pendurado para sempre quando a API está
// inacessível, prendendo o app (no splash, por exemplo).
function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number = REQUEST_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  return fetch(url, { ...init, signal: controller.signal }).finally(() => clearTimeout(timeout));
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`HTTP ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  auth?: boolean;
  token?: string;
  // padrão de 10s; chamadas que o servidor pode concluir depois do cliente desistir (pagamento) pedem mais
  timeoutMs?: number;
};

type SessionTokens = { accessToken: string; refreshToken: string };

let onSessionExpired: (() => void) | null = null;

export function setSessionExpiredHandler(handler: (() => void) | null): void {
  onSessionExpired = handler;
}

export async function persistSession(tokens: SessionTokens): Promise<void> {
  setAccessToken(tokens.accessToken);
  await saveRefreshToken(tokens.refreshToken);
}

export async function clearSession(): Promise<void> {
  setAccessToken(null);
  await clearRefreshToken();
}

let refreshInFlight: Promise<string> | null = null;

export function refreshSession(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = await readRefreshToken();

    if (!refreshToken) throw new ApiError(401, null);

    const response = await fetchWithTimeout(`${BASE_URL}${REFRESH_PATH}`, {
      method: "POST",
      credentials: OMIT_COOKIES,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      throw new ApiError(response.status, await response.json().catch(() => null));
    }

    const tokens = (await response.json()) as SessionTokens;

    await persistSession(tokens);

    return tokens.accessToken;
  })();

  return refreshInFlight.finally(() => {
    refreshInFlight = null;
  });
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, auth = true, token, timeoutMs } = options;

  const params = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");

  const url = `${BASE_URL}${path}${params ? `?${params}` : ""}`;

  // FormData (upload de arquivo) vai como está: o fetch monta o multipart com o boundary
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;

  const send = (bearer: string | null) =>
    fetchWithTimeout(
      url,
      {
        method,
        credentials: OMIT_COOKIES,
        headers: {
          ...(isForm ? {} : { "Content-Type": "application/json" }),
          ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
        },
        body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      },
      timeoutMs,
    );

  let response = await send(token ?? (auth ? getAccessToken() : null));

  if (response.status === 401 && auth && !token && path !== REFRESH_PATH) {
    try {
      response = await send(await refreshSession());
    } catch {
      await clearSession();
      // a tela de login explica que a sessão terminou, em vez de só aparecer sem motivo
      setLogoutReason("sessionEnded");
      onSessionExpired?.();
      throw new ApiError(401, null);
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, await response.json().catch(() => null));
  }

  const text = await response.text();

  return (text ? JSON.parse(text) : undefined) as T;
}
