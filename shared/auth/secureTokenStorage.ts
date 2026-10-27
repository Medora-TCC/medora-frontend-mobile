import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export const REFRESH_TOKEN_KEY = "medora.session.refreshToken";

export const TRUSTED_DEVICE_KEY = "medora.session.trustedDevice";

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

// O expo-secure-store não existe no navegador (a versão web dele é vazia). Na web, a sessão fica
// no sessionStorage: some quando a aba fecha. Não tem a proteção do cofre do celular, então a web
// serve para desenvolvimento e demonstração; o app de verdade guarda os tokens no cofre nativo.
const isWeb = Platform.OS === "web";

const webStorage = (): Storage | null => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
};

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    webStorage()?.setItem(key, value);
    return;
  }

  await SecureStore.setItemAsync(key, value, OPTIONS);
}

async function getItem(key: string): Promise<string | null> {
  if (isWeb) return webStorage()?.getItem(key) ?? null;

  return SecureStore.getItemAsync(key, OPTIONS);
}

async function deleteItem(key: string): Promise<void> {
  if (isWeb) {
    webStorage()?.removeItem(key);
    return;
  }

  await SecureStore.deleteItemAsync(key, OPTIONS);
}

export const saveRefreshToken = (token: string): Promise<void> => setItem(REFRESH_TOKEN_KEY, token);

export const readRefreshToken = (): Promise<string | null> => getItem(REFRESH_TOKEN_KEY);

export const clearRefreshToken = (): Promise<void> => deleteItem(REFRESH_TOKEN_KEY);

export const saveTrustedDeviceToken = (token: string): Promise<void> => setItem(TRUSTED_DEVICE_KEY, token);

export const readTrustedDeviceToken = (): Promise<string | null> => getItem(TRUSTED_DEVICE_KEY);

export const clearTrustedDeviceToken = (): Promise<void> => deleteItem(TRUSTED_DEVICE_KEY);
