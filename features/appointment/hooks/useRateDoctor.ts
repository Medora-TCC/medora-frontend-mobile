import { useCallback, useState } from "react";

import { rateDoctor } from "../api/ratings";
import { MyAppointment } from "../types/myAppointment";

export const useRateDoctor = (t: (key: string) => string) => {
  const [target, setTarget] = useState<MyAppointment | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const open = (appointment: MyAppointment) => {
    setError(undefined);
    setTarget(appointment);
  };

  const close = () => {
    if (submitting) return;
    setTarget(null);
  };

  const confirm = async (rating: number) => {
    if (!target) return;

    setSubmitting(true);
    setError(undefined);

    try {
      await rateDoctor(target.doctorId, rating);
      setRatings((prev) => ({ ...prev, [target.doctorId]: rating }));
      setTarget(null);
    } catch {
      setError(t("myAppointments.errors.rate"));
    } finally {
      setSubmitting(false);
    }
  };

  const ratingOf = useCallback(
    (appointment: MyAppointment): number | undefined => ratings[appointment.doctorId],
    [ratings],
  );

  return { target, open, close, confirm, submitting, error, ratingOf };
};
