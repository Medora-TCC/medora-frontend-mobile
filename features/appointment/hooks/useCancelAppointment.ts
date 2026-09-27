import { useState } from "react";

import { isCancelTooLate } from "../api/appointments";
import { MyAppointment } from "../types/myAppointment";

export const useCancelAppointment = (
  cancel: (appointmentId: string) => Promise<void>,
  t: (key: string) => string,
  onCancelled?: () => void,
) => {
  const [target, setTarget] = useState<MyAppointment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const open = (appointment: MyAppointment) => {
    setError(undefined);
    setTarget(appointment);
  };

  const close = () => {
    if (submitting) return;
    setTarget(null);
  };

  const confirm = async (appointmentId: string) => {
    setSubmitting(true);
    setError(undefined);

    try {
      await cancel(appointmentId);
      setTarget(null);
      onCancelled?.();
    } catch (err) {
      setError(t(isCancelTooLate(err) ? "myAppointments.errors.cancelTooLate" : "myAppointments.errors.cancel"));
    } finally {
      setSubmitting(false);
    }
  };

  return { target, open, close, confirm, submitting, error };
};
