import { useCallback, useEffect, useState } from "react";

import { ConsentTerm, acceptTelemedicineConsent, getTelemedicineConsent } from "../api/consent";

// pending: precisa aceitar o termo; unavailable: não aceitou e a consulta já não permite aceitar
export type ConsentState = "loading" | "pending" | "accepted" | "unavailable" | "error";

/**
 * Termo de telemedicina da consulta: o paciente só entra na sala depois de aceitar o termo vigente,
 * e o aceite fica registrado no servidor (não basta tocar em "aceitar" no aparelho).
 */
export const useTelemedicineConsent = (appointmentId: string | undefined) => {
  const [state, setState] = useState<ConsentState>("loading");
  const [term, setTerm] = useState<ConsentTerm | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    // sem consulta não há termo para aceitar
    if (!appointmentId) {
      setState("unavailable");
      return;
    }

    setState("loading");

    try {
      const consent = await getTelemedicineConsent(appointmentId);
      setTerm(consent.term);
      setState(consent.accepted ? "accepted" : consent.canAccept && consent.term ? "pending" : "unavailable");
    } catch {
      setState("error");
    }
  }, [appointmentId]);

  useEffect(() => {
    load();
  }, [load]);

  const accept = async () => {
    if (!appointmentId) return;

    setSubmitting(true);
    setFailed(false);

    try {
      await acceptTelemedicineConsent(appointmentId);
      setState("accepted");
    } catch {
      // pode ter sido aceito em outro aparelho, ou a consulta mudou de status: o servidor decide
      try {
        const consent = await getTelemedicineConsent(appointmentId);
        if (consent.accepted) setState("accepted");
        else setFailed(true);
      } catch {
        setFailed(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return { state, term, accept, submitting, failed, reload: load };
};
