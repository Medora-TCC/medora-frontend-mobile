import { ConsultationType } from "./appointment";

export enum AppointmentStatus {
  SCHEDULED = "SCHEDULED",
  CONFIRMED = "CONFIRMED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  CANCELLED_BY_PATIENT = "CANCELLED_BY_PATIENT",
  CANCELLED_BY_DOCTOR = "CANCELLED_BY_DOCTOR",
  NO_SHOW = "NO_SHOW",
}

export type MyAppointment = {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorImage?: string;
  date: string;
  time: string;
  consultationType: ConsultationType;
  status: AppointmentStatus;
  reason?: string;
  location?: string;
  userRating?: number;
};

export const isScheduledStatus = (s: AppointmentStatus) =>
  s === AppointmentStatus.SCHEDULED ||
  s === AppointmentStatus.CONFIRMED ||
  s === AppointmentStatus.IN_PROGRESS;

export const isHistoryStatus = (s: AppointmentStatus) => !isScheduledStatus(s);
