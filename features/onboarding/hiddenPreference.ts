import * as SecureStore from "expo-secure-store";

// "não mostrar mais" fica salvo no aparelho: sem tabela nova no backend.
// Vale por aparelho; reinstalar o app ou trocar de celular mostra o carrossel de novo.
const HIDDEN_KEY = "medora.onboarding.hidden";

export async function isOnboardingHidden(): Promise<boolean> {
  try {
    return (await SecureStore.getItemAsync(HIDDEN_KEY)) === "1";
  } catch {
    // na web o secure-store não funciona: mostra o carrossel
    return false;
  }
}

export async function hideOnboarding(): Promise<void> {
  try {
    await SecureStore.setItemAsync(HIDDEN_KEY, "1");
  } catch {
    // sem onde salvar (web): segue sem lembrar
  }
}
