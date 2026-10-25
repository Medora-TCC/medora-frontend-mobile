// Endereço usado quando nada foi configurado e não dá para descobrir (build de produção sem variável).
const FALLBACK_BASE_URL = "https://localhost:7069";

const DEFAULT_API_PORT = "5262";

export type BaseUrlInputs = {
  // EXPO_PUBLIC_API_BASE_URL: se estiver preenchida, ela sempre vale
  configured?: string;
  // EXPO_PUBLIC_API_PORT: porta da API quando o endereço é descoberto
  port?: string;
  // só em desenvolvimento o endereço é descoberto sozinho
  isDev: boolean;
  // na web, o endereço da própria página (window.location.hostname)
  webHostname?: string;
  // no celular, "ip:porta" do servidor do Expo (Constants.expoConfig.hostUri)
  expoHostUri?: string;
};

// Pelo túnel do Expo (--tunnel) só o app é exposto, não a API: o endereço do túnel não serve para ela.
const isTunnelHost = (host: string): boolean => /(\.exp\.direct|\.ngrok[\w-]*\.\w+)$/i.test(host);

const hostOf = (hostUri?: string): string | undefined => /^(?:\w+:\/\/)?([^:/]+)/.exec(hostUri ?? "")?.[1];

/**
 * Decide o endereço da API. Em desenvolvimento, o celular já conhece o IP do computador (é de lá que ele baixa
 * o app), então a API é procurada nesse mesmo IP, sem precisar editar o .env quando a rede muda.
 */
export function resolveApiBaseUrl({ configured, port, isDev, webHostname, expoHostUri }: BaseUrlInputs): string {
  const explicit = configured?.trim();

  if (explicit) return explicit.replace(/\/+$/, "");

  if (isDev) {
    const host = webHostname || hostOf(expoHostUri);

    if (host && !isTunnelHost(host)) return `http://${host}:${port?.trim() || DEFAULT_API_PORT}`;
  }

  return FALLBACK_BASE_URL;
}
