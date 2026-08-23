import { ConsultationType } from "@/features/appointment/types/appointment";
import { request } from "@/shared/api/http";

export type AvailabilityType = "InPerson" | "Online" | "Any";

export interface AvailableSlot {
  time: string;
  type: AvailabilityType;
}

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
