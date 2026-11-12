import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { cancelAppointment, getMyAppointments } from "../api/appointments";
import { isScheduledStatus, MyAppointment } from "../types/myAppointment";

export type MyAppointmentsStatus = "loading" | "ready" | "error";

export const useMyAppointments = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const [appointments, setAppointments] = useState<MyAppointment[]>([]);
  const [status, setStatus] = useState<MyAppointmentsStatus>("loading");
  const [refreshing, setRefreshing] = useState(false);

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;

    try {
      const result = await getMyAppointments();
      if (id !== requestId.current) return;
      setAppointments(result);
      setStatus("ready");
    } catch {
      // se a lista já estava na tela (ex.: puxar para atualizar sem internet), mantém o que há
      if (id === requestId.current) setStatus((current) => (current === "ready" ? current : "error"));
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

  // puxar para atualizar: mostra só o indicador do gesto, sem trocar a lista por um carregando
  const refresh = useCallback(async () => {
    setRefreshing(true);

    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const cancel = useCallback(
    async (appointmentId: string) => {
      await cancelAppointment(appointmentId);
      await load();
    },
    [load],
  );

  return { appointments, status, reload, refresh, refreshing, cancel };
};

const startOf = (appointment: MyAppointment) =>
  appointment.startDateTime ? Date.parse(appointment.startDateTime) : Number.POSITIVE_INFINITY;

// a consulta continua em Agendadas (e no card do início) durante todo o horário
// e mais 5 minutos depois do fim, antes de ir para o histórico
export const KEEP_AFTER_END_MS = 5 * 60 * 1000;

const endOf = (appointment: MyAppointment) =>
  appointment.endDateTime ? Date.parse(appointment.endDateTime) : startOf(appointment);

// Agendadas: status em aberto e ainda não terminada (com a folga acima), da mais próxima para a mais distante.
// Histórico: todo o resto (inclusive uma agendada cujo horário já passou), da mais recente
// para a mais antiga, que é a ordem em que o backend já devolve.
export const splitAppointments = (appointments: MyAppointment[], now = Date.now()) => {
  const upcoming: MyAppointment[] = [];
  const history: MyAppointment[] = [];

  for (const appointment of appointments) {
    const isAhead = endOf(appointment) + KEEP_AFTER_END_MS >= now;
    (isScheduledStatus(appointment.status) && isAhead ? upcoming : history).push(appointment);
  }

  upcoming.sort((a, b) => startOf(a) - startOf(b));

  return { upcoming, history };
};
