import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { listDoctors, UserLocation } from "../api/doctors";
import { Doctor } from "../types/doctor";
import { getUserLocation } from "../utils/userLocation";

export type DoctorsStatus = "loading" | "ready" | "error";

export const useDoctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [status, setStatus] = useState<DoctorsStatus>("loading");
  const [hasLocation, setHasLocation] = useState(false);

  const requestId = useRef(0);
  // a localização é pedida uma vez por tela; recarregar reaproveita a mesma
  const location = useRef<Promise<UserLocation | undefined> | null>(null);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    try {
      location.current ??= getUserLocation();
      const userLocation = await location.current;
      const result = await listDoctors(userLocation);
      if (id !== requestId.current) return;
      setHasLocation(userLocation !== undefined);
      // favoritos ainda não existem no backend: preserva o que o usuário marcou nesta sessão
      setDoctors((previous) => {
        const favorites = new Set(previous.filter((d) => d.isFavorite).map((d) => d.id));
        return result.map((d) => ({ ...d, isFavorite: favorites.has(d.id) }));
      });
      setStatus("ready");
    } catch {
      if (id === requestId.current) setStatus("error");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const reload = useCallback(() => {
    setStatus("loading");
    load();
  }, [load]);

  const toggleFavorite = useCallback((doctorId: string) => {
    setDoctors((previous) =>
      previous.map((d) => (d.id === doctorId ? { ...d, isFavorite: !d.isFavorite } : d)),
    );
  }, []);

  return { doctors, status, hasLocation, reload, toggleFavorite };
};
