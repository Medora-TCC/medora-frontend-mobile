import { useState } from "react";

import { ApiError } from "@/shared/api/http";
import { IssueReason, reportAppointmentIssue } from "../api/issues";
import { MyAppointment } from "../types/myAppointment";

const detailOf = (error: unknown): string | undefined => {
  if (!(error instanceof ApiError) || error.status !== 409) return undefined;
  const body = error.body as { detail?: string } | undefined;
  return body?.detail;
};

export const useReportIssue = (t: (key: string) => string) => {
  const [target, setTarget] = useState<MyAppointment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [reported, setReported] = useState<Record<string, boolean>>({});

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
      await reportAppointmentIssue(target.id, reason);
      setReported((prev) => ({ ...prev, [target.id]: true }));
      setTarget(null);
    } catch (e) {
      // as regras (prazo, consulta paga, relato repetido) vêm do servidor com a mensagem pronta
      setError(detailOf(e) ?? t("myAppointments.errors.reportIssue"));
    } finally {
      setSubmitting(false);
    }
  };

  const wasReported = (appointment: MyAppointment) => !!reported[appointment.id];

  return { target, open, close, confirm, submitting, error, wasReported };
};
