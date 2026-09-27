import { toAvailabilityType } from "@/features/doctor/api/availability";
import { ApiError, request } from "@/shared/api/http";
import { ConsultationType } from "../types/appointment";

export interface ScheduleAppointmentInput {
  doctorId: string;
  date: string;
  time: string;
  consultationType: ConsultationType;
}

export interface ScheduleAppointmentOutput {
  appointmentId: number;
  startDateTime: string;
  endDateTime: string;
  status: string;
  type: string;
}

export async function scheduleAppointment(input: ScheduleAppointmentInput): Promise<ScheduleAppointmentOutput> {
  return request<ScheduleAppointmentOutput>("/api/appointments", {
    method: "POST",
    body: {
      doctorId: input.doctorId,
      date: input.date,
      slotTime: `${input.time}:00`,
      type: toAvailabilityType(input.consultationType),
    },
  });
}

export const isSlotTaken = (error: unknown): boolean => error instanceof ApiError && error.status === 409;
