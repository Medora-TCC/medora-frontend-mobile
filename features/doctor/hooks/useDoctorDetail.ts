import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/shared/api/http";
import { getDoctorDetail } from "../api/doctors";
import { listFavoriteDoctorIds, setFavorite } from "../api/favorites";
import { Doctor } from "../types/doctor";

export type DoctorDetailStatus = "loading" | "ready" | "notFound" | "error";

export const useDoctorDetail = (doctorId?: string) => {
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [status, setStatus] = useState<DoctorDetailStatus>("loading");

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    if (!doctorId) {
      setStatus("notFound");
      return;
    }

    setStatus("loading");

    try {
      const [result, favorites] = await Promise.all([
        getDoctorDetail(doctorId),
        listFavoriteDoctorIds().catch(() => null),
      ]);
      if (id !== requestId.current) return;
      setDoctor({ ...result, isFavorite: favorites?.has(result.id) ?? false });
      setStatus("ready");
    } catch (error) {
      if (id !== requestId.current) return;
      setStatus(error instanceof ApiError && error.status === 404 ? "notFound" : "error");
    }
  }, [doctorId]);

  useEffect(() => {
    load();
  }, [load]);

  // muda na hora e desfaz se o servidor recusar
  const toggleFavorite = useCallback(() => {
    if (!doctor) return;
    const favorite = !doctor.isFavorite;
    const apply = (value: boolean) =>
      setDoctor((previous) => (previous ? { ...previous, isFavorite: value } : previous));

    apply(favorite);
    setFavorite(doctor.id, favorite).catch(() => apply(!favorite));
  }, [doctor]);

  return { doctor, status, reload: load, toggleFavorite };
};
