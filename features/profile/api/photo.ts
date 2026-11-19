import { BASE_URL, refreshSession, request } from "@/shared/api/http";
import { getAccessToken } from "@/shared/auth/tokenStore";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";

const PHOTO_PATH = "/api/v1/profile-photo";
// a foto aparece no máximo a 96pt; 512px sobra para telas de alta densidade
const PHOTO_SIZE = 512;

// Regravar a imagem descarta o EXIF (GPS, aparelho, data) antes de sair do celular (LGPD, art. 6º, III);
// o servidor limpa de novo por garantia
const prepare = async (uri: string) => {
  const image = await ImageManipulator.manipulate(uri).resize({ width: PHOTO_SIZE }).renderAsync();
  return image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: Platform.OS !== "web" });
};

const base64ToBytes = (base64: string) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

export async function uploadMyPhoto(uri: string): Promise<void> {
  const clean = await prepare(uri);
  const form = new FormData();

  if (Platform.OS === "web") {
    form.append("file", await (await fetch(clean.uri)).blob(), "foto.jpg");
  } else {
    // O fetch do Expo (SDK 52+) não aceita o arquivo pelo endereço local ({ uri, name, type }, o jeito antigo
    // do React Native): a parte precisa entregar os bytes. A foto já reduzida tem poucos KB.
    const bytes = base64ToBytes(clean.base64 ?? "");
    form.append("file", { name: "foto.jpg", type: "image/jpeg", bytes: async () => bytes } as unknown as Blob);
  }

  await request<void>(PHOTO_PATH, { method: "PUT", body: form, timeoutMs: 30_000 });
}

export const deleteMyPhoto = () => request<void>(PHOTO_PATH, { method: "DELETE" });

export type PhotoSource = { uri: string };

const bytesToBase64 = (bytes: Uint8Array) => {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
};

// A foto do paciente só sai com o token dele. O <Image> do Android (arquitetura nova) não manda o cabeçalho
// Authorization, então ela é baixada aqui (renovando o token se preciso) e vira um data URI para o Avatar.
// Sem foto (404) ou sem rede, devolve undefined e ficam as iniciais.
export async function loadMyPhoto(): Promise<PhotoSource | undefined> {
  const get = (token: string | null) =>
    fetch(`${BASE_URL}${PHOTO_PATH}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });

  let response = await get(getAccessToken());
  if (response.status === 401) response = await get(await refreshSession());
  if (!response.ok) return undefined;

  const type = response.headers.get("content-type") ?? "image/jpeg";
  const bytes = new Uint8Array(await response.arrayBuffer());

  return { uri: `data:${type};base64,${bytesToBase64(bytes)}` };
}
