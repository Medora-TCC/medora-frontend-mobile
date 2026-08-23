import * as SecureStore from "expo-secure-store";

export const REFRESH_TOKEN_KEY = "medora.session.refreshToken";

export const TRUSTED_DEVICE_KEY = "medora.session.trustedDevice";

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function saveRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, OPTIONS);
}

export async function readRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY, OPTIONS);
}

export async function clearRefreshToken(): Promise<void> {
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, OPTIONS);
}

export async function saveTrustedDeviceToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TRUSTED_DEVICE_KEY, token, OPTIONS);
}

export async function readTrustedDeviceToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TRUSTED_DEVICE_KEY, OPTIONS);
}

export async function clearTrustedDeviceToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TRUSTED_DEVICE_KEY, OPTIONS);
}
