import { ConsultationType } from "@/features/appointment/types/appointment";
import { request } from "@/shared/api/http";

export type AvailabilityType = "InPerson" | "Online" | "Any";

export interface AvailableSlot {
  // "HH:mm" no fuso do médico
  time: string;
  type: AvailabilityType;
  startDateTime: string;
  endDateTime: string;
  timeZoneId: string;
}

export interface DayAvailability {
  // "yyyy-MM-dd"
  date: string;
  slots: AvailableSlot[];
}

export const AVAILABILITY_WINDOW_DAYS = 30;

const TYPE_BY_CONSULTATION: Record<ConsultationType, AvailabilityType> = {
  [ConsultationType.IN_PERSON]: "InPerson",
  [ConsultationType.TELEMEDICINE]: "Online",
};

export const toAvailabilityType = (consultationType: ConsultationType): AvailabilityType => TYPE_BY_CONSULTATION[consultationType];

export async function getAvailableSlots(
  doctorId: string,
  date: string,
  consultationType?: ConsultationType,
): Promise<AvailableSlot[]> {
  return request<AvailableSlot[]>(`/api/doctors/availability/${doctorId}/daily`, {
    query: {
      date,
      type: consultationType ? toAvailabilityType(consultationType) : undefined,
    },
  });
}

export async function getAvailabilityRange(
  doctorId: string,
  from: string,
  to: string,
  consultationType?: ConsultationType,
): Promise<DayAvailability[]> {
  return request<DayAvailability[]>(`/api/doctors/availability/${doctorId}/range`, {
    query: {
      from,
      to,
      type: consultationType ? toAvailabilityType(consultationType) : undefined,
    },
  });
}
