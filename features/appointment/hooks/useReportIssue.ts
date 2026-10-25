import { useCallback, useEffect, useState } from "react";

import { ApiError } from "@/shared/api/http";
import { AppointmentIssue, IssueReason, getMyAppointmentIssue, reportAppointmentIssue } from "../api/issues";
import { MyAppointment } from "../types/myAppointment";

const detailOf = (error: unknown): string | undefined => {
  if (!(error instanceof ApiError) || error.status !== 409) return undefined;
  const body = error.body as { detail?: string } | undefined;
  return body?.detail;
};

/**
 * Relato de problema de uma teleconsulta: carrega o relato que já existe (para mostrar o andamento)
 * e permite enviar um novo.
 */
export const useReportIssue = (
  t: (key: string) => string,
  appointmentId: string | undefined,
  shouldLoad: boolean,
) => {
  const [target, setTarget] = useState<MyAppointment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [issue, setIssue] = useState<AppointmentIssue | null>(null);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    if (!appointmentId || !shouldLoad) return;
    try {
      setIssue(await getMyAppointmentIssue(appointmentId));
    } catch {
      // sem conexão: mantém o que já tinha; o servidor ainda recusa relato repetido
    } finally {
      setLoaded(true);
    }
  }, [appointmentId, shouldLoad]);

  useEffect(() => {
    load();
  }, [load]);

  const open = (appointment: MyAppointment) => {
    setError(undefined);
    setTarget(appointment);
  };

  const close = () => {
    if (submitting) return;
    setTarget(null);
  };

  const confirm = async (reason: IssueReason) => {
    if (!target) return;

    setSubmitting(true);
    setError(undefined);

    try {
      setIssue(await reportAppointmentIssue(target.id, reason));
      setTarget(null);
    } catch (e) {
      // as regras (prazo, consulta paga, relato repetido) vêm do servidor com a mensagem pronta
      setError(detailOf(e) ?? t("myAppointments.errors.reportIssue"));
    } finally {
      setSubmitting(false);
    }
  };

  return { target, open, close, confirm, submitting, error, issue, loaded, reload: load };
};
