import * as SecureStore from "expo-secure-store";

// preferências do app guardadas no próprio aparelho (não vão para o servidor):
// valem até o app ser desinstalado ou os dados dele serem apagados
const KEYS = {
  language: "medora.prefs.language",
  theme: "medora.prefs.theme",
} as const;

type PreferenceKey = keyof typeof KEYS;

export async function readPreference(key: PreferenceKey): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEYS[key]);
  } catch {
    // na web o secure-store não funciona: segue com o padrão
    return null;
  }
}

export async function savePreference(key: PreferenceKey, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(KEYS[key], value);
  } catch {
    // sem onde salvar (web): a escolha vale só até fechar o app
  }
}
