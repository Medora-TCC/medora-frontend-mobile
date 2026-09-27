import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { cancelAppointment, getMyAppointments } from "../api/appointments";
import { isScheduledStatus, MyAppointment } from "../types/myAppointment";

export type MyAppointmentsStatus = "loading" | "ready" | "error";

export const useMyAppointments = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const [appointments, setAppointments] = useState<MyAppointment[]>([]);
  const [status, setStatus] = useState<MyAppointmentsStatus>("loading");

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    try {
      const result = await getMyAppointments();
      if (id !== requestId.current) return;
      setAppointments(result);
      setStatus("ready");
    } catch {
      if (id === requestId.current) setStatus("error");
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      load();
    }, [enabled, load]),
  );

  const reload = useCallback(() => {
    setStatus("loading");
    load();
  }, [load]);

  const cancel = useCallback(
    async (appointmentId: string) => {
      await cancelAppointment(appointmentId);
      await load();
    },
    [load],
  );

  return { appointments, status, reload, cancel };
};

const startOf = (appointment: MyAppointment) =>
  appointment.startDateTime ? Date.parse(appointment.startDateTime) : Number.POSITIVE_INFINITY;

// Agendadas: status em aberto e ainda por acontecer, da mais próxima para a mais distante.
// Histórico: todo o resto (inclusive uma agendada cujo horário já passou), da mais recente
// para a mais antiga, que é a ordem em que o backend já devolve.
export const splitAppointments = (appointments: MyAppointment[], now = Date.now()) => {
  const upcoming: MyAppointment[] = [];
  const history: MyAppointment[] = [];

  for (const appointment of appointments) {
    const isAhead = startOf(appointment) >= now;
    (isScheduledStatus(appointment.status) && isAhead ? upcoming : history).push(appointment);
  }

  upcoming.sort((a, b) => startOf(a) - startOf(b));

  return { upcoming, history };
};
