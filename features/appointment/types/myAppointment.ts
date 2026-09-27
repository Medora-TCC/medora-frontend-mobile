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

export type MyAppointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty?: string;
  doctorImage?: string;
  // "dd/MM/yyyy" e "HH:mm", no fuso do médico
  date: string;
  time: string;
  startDateTime?: string;
  consultationType: ConsultationType;
  status: AppointmentStatus;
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

// só esses dois aceita cancelar
export const CANCELLABLE_STATUSES: AppointmentStatus[] = [
  AppointmentStatus.Scheduled,
  AppointmentStatus.Confirmed,
];

export const isScheduledStatus = (s: AppointmentStatus) => OPEN_STATUSES.includes(s);

export const isHistoryStatus = (s: AppointmentStatus) => !isScheduledStatus(s);
