import { ConsultationType } from "./appointment";

export enum AppointmentStatus {
  Available = "Available",
  Scheduled = "Scheduled",
  AwaitingPayment = "AwaitingPayment",
  AwaitingConfirmation = "AwaitingConfirmation",
  Confirmed = "Confirmed",
  InProgress = "InProgress",
  Completed = "Completed",
  RescheduleNeeded = "RescheduleNeeded",
  Canceled = "Canceled",
  Absent = "Absent",
}

// por que a consulta foi cancelada; ConfirmationExpired: o médico não confirmou em 3 dias e a reserva foi liberada
export type CancellationReason = "CanceledByPatient" | "CanceledByDoctor" | "RejectedByDoctor" | "ConfirmationExpired";

export type MyAppointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty?: string;
  doctorImage?: string;
  // "dd/MM/yyyy" e "HH:mm", no fuso do médico
  date: string;
  time: string;
  meetingCode?: string;
  startDateTime?: string;
  endDateTime?: string;
  consultationType: ConsultationType;
  status: AppointmentStatus;
  cancellationReason?: CancellationReason;
  reason?: string;
  location?: string;
  userRating?: number;
  cancellable?: boolean;
};

// consulta ainda em aberto: vai acontecer ou está acontecendo
const OPEN_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.Scheduled,
  AppointmentStatus.AwaitingPayment,
  AppointmentStatus.AwaitingConfirmation,
  AppointmentStatus.Confirmed,
  AppointmentStatus.InProgress,
  AppointmentStatus.RescheduleNeeded,
];

// o backend cancela nesses quatro; se já houve pagamento, libera a reserva ou estorna
export const CANCELLABLE_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.Scheduled,
  AppointmentStatus.AwaitingPayment,
  AppointmentStatus.AwaitingConfirmation,
  AppointmentStatus.Confirmed,
];

// consulta online que o paciente ainda pode pagar
export const isPayableStatus = (s: AppointmentStatus) => s === AppointmentStatus.Scheduled;

// só entra na sala quem tem a consulta confirmada (e, portanto, paga)
const canJoinRoomStatus = (s: AppointmentStatus) =>
  s === AppointmentStatus.Confirmed || s === AppointmentStatus.InProgress;

// a sala abre 5 minutos antes do horário marcado, a mesma janela do backend
export const JOIN_ROOM_EARLY_MS = 5 * 60 * 1000;

// depois do fim ainda dá para voltar por 15 minutos (queda de conexão no final), a mesma tolerância do backend
const JOIN_ROOM_LATE_MS = 15 * 60 * 1000;

// a sala abre 5 minutos antes e fecha 15 minutos depois do fim, a mesma janela do backend
const roomWindow = (appointment: MyAppointment) => {
  const start = appointment.startDateTime ? Date.parse(appointment.startDateTime) : NaN;
  const end = appointment.endDateTime ? Date.parse(appointment.endDateTime) : NaN;
  return { opensAt: start - JOIN_ROOM_EARLY_MS, closesAt: end + JOIN_ROOM_LATE_MS };
};

// já passou da tolerância depois do fim: a sala não abre mais
const isRoomClosed = (appointment: MyAppointment, now: number) => now > roomWindow(appointment).closesAt;

// confirmada (ou em andamento) e dentro da janela de entrada
export const isRoomOpen = (appointment: MyAppointment, now = Date.now()) => {
  if (!canJoinRoomStatus(appointment.status)) return false;
  if (isRoomClosed(appointment, now)) return false;
  if (appointment.status === AppointmentStatus.InProgress) return true;
  return now >= roomWindow(appointment).opensAt;
};

// confirmada, mas a sala ainda não abriu: a tela avisa quando abre
export const isRoomPending = (appointment: MyAppointment, now = Date.now()) =>
  appointment.status === AppointmentStatus.Confirmed && now < roomWindow(appointment).opensAt;

export const isScheduledStatus = (s: AppointmentStatus) => OPEN_STATUSES.includes(s);

export const isHistoryStatus = (s: AppointmentStatus) => !isScheduledStatus(s);

// mesmo prazo do servidor: o problema pode ser relatado até 7 dias depois do horário da consulta
const ISSUE_REPORT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const ISSUE_REPORTABLE_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.Confirmed,
  AppointmentStatus.InProgress,
  AppointmentStatus.Completed,
];

// teleconsulta paga que já começou (ou já foi concluída) e ainda está no prazo; o servidor confere o resto
export const canReportIssue = (appointment: MyAppointment, windowMs = ISSUE_REPORT_WINDOW_MS, now = Date.now()) =>
  issueBlockReason(appointment, true, now, windowMs) === null;

// e-mail mostrado quando o relato não pode ser feito pelo app
export const SUPPORT_EMAIL = "suporte@medora.com.br";

export type IssueBlockReason = "inPerson" | "notConfirmed" | "notStarted" | "expired";

// por que o paciente não consegue relatar problema pelo app (null quando consegue)
export const issueBlockReason = (
  appointment: MyAppointment,
  isOnline: boolean,
  now = Date.now(),
  windowMs = ISSUE_REPORT_WINDOW_MS,
): IssueBlockReason | null => {
  if (!isOnline) return "inPerson";
  if (!appointment.startDateTime || !ISSUE_REPORTABLE_STATUSES.includes(appointment.status)) return "notConfirmed";
  const start = new Date(appointment.startDateTime).getTime();
  const started = start <= now || appointment.status === AppointmentStatus.Completed;
  if (!started) return "notStarted";
  return now - start <= windowMs ? null : "expired";
};
