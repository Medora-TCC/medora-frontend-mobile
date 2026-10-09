import * as Location from "expo-location";

import { UserLocation } from "../api/doctors";

// Pede a localização só quando precisa; se o usuário negar ou falhar, a busca segue sem distância
export const getUserLocation = async (): Promise<UserLocation | undefined> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== Location.PermissionStatus.GRANTED) return undefined;

    const position =
      (await Location.getLastKnownPositionAsync()) ??
      (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));

    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch {
    return undefined;
  }
};
