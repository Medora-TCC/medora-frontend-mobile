import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { listDoctors } from "../api/doctors";
import { Doctor } from "../types/doctor";
import { getUserLocation, LocationIssue, UserLocationResult } from "../utils/userLocation";

export type DoctorsStatus = "loading" | "ready" | "error";

export const useDoctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [status, setStatus] = useState<DoctorsStatus>("loading");
  const [hasLocation, setHasLocation] = useState(false);
  const [locationIssue, setLocationIssue] = useState<LocationIssue | undefined>();

  const requestId = useRef(0);
  // a localização é pedida uma vez por tela; recarregar reaproveita a mesma
  const location = useRef<Promise<UserLocationResult> | null>(null);
  const lastIssue = useRef<LocationIssue | undefined>(undefined);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    try {
      location.current ??= getUserLocation();
      const { location: userLocation, issue } = await location.current;
      const result = await listDoctors(userLocation);
      if (id !== requestId.current) return;
      setHasLocation(userLocation !== undefined);
      lastIssue.current = issue;
      setLocationIssue(issue);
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
      // voltando das configurações do aparelho, confere de novo (sem repetir o pedido se ele só recusou)
      if (lastIssue.current && lastIssue.current !== "denied") location.current = null;
      load();
    }, [load]),
  );

  const reload = useCallback(() => {
    setStatus("loading");
    load();
  }, [load]);

  // depois de ligar o GPS ou liberar a permissão, pede a posição de novo
  const retryLocation = useCallback(() => {
    location.current = null;
    load();
  }, [load]);

  const toggleFavorite = useCallback((doctorId: string) => {
    setDoctors((previous) =>
      previous.map((d) => (d.id === doctorId ? { ...d, isFavorite: !d.isFavorite } : d)),
    );
  }, []);

  return { doctors, status, hasLocation, locationIssue, reload, retryLocation, toggleFavorite };
};
