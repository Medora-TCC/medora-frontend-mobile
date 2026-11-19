import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { listDoctors } from "../api/doctors";
import { listFavoriteDoctorIds, setFavorite } from "../api/favorites";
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
      // sem favoritos (falha ou sessão expirada) a busca continua funcionando
      const [result, favorites] = await Promise.all([
        listDoctors(userLocation),
        listFavoriteDoctorIds().catch(() => null),
      ]);
      if (id !== requestId.current) return;
      setHasLocation(userLocation !== undefined);
      lastIssue.current = issue;
      setLocationIssue(issue);
      setDoctors((previous) => {
        const marked = favorites ?? new Set(previous.filter((d) => d.isFavorite).map((d) => d.id));
        return result.map((d) => ({ ...d, isFavorite: marked.has(d.id) }));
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

  // puxar para atualizar: só o indicador do gesto, sem trocar a lista por um carregando
  const [refreshing, setRefreshing] = useState(false);
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  // depois de ligar o GPS ou liberar a permissão, pede a posição de novo
  const retryLocation = useCallback(() => {
    location.current = null;
    load();
  }, [load]);

  // o toggle lê a lista atual sem ser recriado a cada mudança; a ref é atualizada depois do render
  const doctorsRef = useRef(doctors);
  useEffect(() => {
    doctorsRef.current = doctors;
  }, [doctors]);

  // muda na hora e desfaz se o servidor recusar
  const toggleFavorite = useCallback((doctorId: string) => {
    const current = doctorsRef.current.find((d) => d.id === doctorId);
    if (!current) return;
    const favorite = !current.isFavorite;
    const apply = (value: boolean) =>
      setDoctors((previous) => previous.map((d) => (d.id === doctorId ? { ...d, isFavorite: value } : d)));

    apply(favorite);
    setFavorite(doctorId, favorite).catch(() => apply(!favorite));
  }, []);

  return { doctors, status, hasLocation, locationIssue, reload, refresh, refreshing, retryLocation, toggleFavorite };
};
