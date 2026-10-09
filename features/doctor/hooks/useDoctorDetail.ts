import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/shared/api/http";
import { getDoctorDetail } from "../api/doctors";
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
      const result = await getDoctorDetail(doctorId);
      if (id !== requestId.current) return;
      setDoctor(result);
      setStatus("ready");
    } catch (error) {
      if (id !== requestId.current) return;
      setStatus(error instanceof ApiError && error.status === 404 ? "notFound" : "error");
    }
  }, [doctorId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFavorite = useCallback(() => {
    setDoctor((previous) => (previous ? { ...previous, isFavorite: !previous.isFavorite } : previous));
  }, []);

  return { doctor, status, reload: load, toggleFavorite };
};
