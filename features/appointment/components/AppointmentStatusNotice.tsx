import { InfoBanner } from "@/shared/components/InfoBanner";
import { useTranslation } from "react-i18next";

import { AppointmentStatus, CancellationReason } from "../types/myAppointment";

// Explica ao paciente, em uma frase, o que o status da teleconsulta significa para o dinheiro dele.
const NOTICE_BY_STATUS: Partial<Record<AppointmentStatus, string>> = {
  [AppointmentStatus.Scheduled]: "myAppointments.notice.scheduled",
  [AppointmentStatus.AwaitingPayment]: "myAppointments.notice.awaitingPayment",
  [AppointmentStatus.AwaitingConfirmation]: "myAppointments.notice.awaitingConfirmation",
  [AppointmentStatus.Confirmed]: "myAppointments.notice.confirmed",
  [AppointmentStatus.RescheduleNeeded]: "myAppointments.notice.rescheduleNeeded",
  [AppointmentStatus.Canceled]: "myAppointments.notice.canceled",
};

type Props = {
  status: AppointmentStatus;
  cancellationReason?: CancellationReason;
  // só a teleconsulta tem pagamento: consulta presencial não mostra aviso
  isOnline: boolean;
};

export const AppointmentStatusNotice = ({ status, cancellationReason, isOnline }: Props) => {
  const { t } = useTranslation("appointments");

  const key =
    status === AppointmentStatus.Canceled && cancellationReason === "ConfirmationExpired"
      ? "myAppointments.notice.confirmationExpired"
      : NOTICE_BY_STATUS[status];

  if (!isOnline || !key) return null;

  return <InfoBanner text={t(key)} />;
};
