import * as Location from "expo-location";

import { UserLocation } from "../api/doctors";

// denied: o usuário recusou (blocked: recusou de vez, só pelas configurações do aparelho);
// disabled: o GPS do aparelho está desligado; unavailable: não deu para obter a posição a tempo
export type LocationIssue = "denied" | "blocked" | "disabled" | "unavailable";

export type UserLocationResult = { location: UserLocation; issue?: undefined } | { location?: undefined; issue: LocationIssue };

// Sem limite, o getCurrentPositionAsync pode ficar esperando o GPS para sempre e a lista não carrega
const POSITION_TIMEOUT_MS = 10_000;
// posição de até 5 minutos atrás ainda serve para ordenar por distância
const LAST_KNOWN_MAX_AGE_MS = 5 * 60 * 1000;

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T | undefined> =>
  Promise.race([promise, new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms))]);

// Pede a localização só quando precisa; se não der, a busca segue sem distância e a tela explica o motivo
export const getUserLocation = async (): Promise<UserLocationResult> => {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) {
      return { issue: permission.canAskAgain ? "denied" : "blocked" };
    }

    if (!(await Location.hasServicesEnabledAsync())) return { issue: "disabled" };

    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS })) ??
      (await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        POSITION_TIMEOUT_MS,
      ));

    if (!position) return { issue: "unavailable" };

    return { location: { latitude: position.coords.latitude, longitude: position.coords.longitude } };
  } catch {
    return { issue: "unavailable" };
  }
};
