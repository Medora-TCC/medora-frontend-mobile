import { AvailabilityType, toAvailabilityType } from "@/features/doctor/api/availability";
import { doctorPhotoUrl } from "@/features/doctor/api/doctors";
import { ApiError, request } from "@/shared/api/http";
import { ConsultationType } from "../types/appointment";
import { AppointmentStatus, CANCELLABLE_STATUSES, CancellationReason, MyAppointment } from "../types/myAppointment";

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
  status: AppointmentStatus;
  type: AvailabilityType;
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

interface PatientAppointmentOutput {
  appointmentId: number;
  startDateTime: string;
  endDateTime: string;
  meetingCode?: string;
  // "dd/MM/yyyy HH:mm" no fuso do médico
  localStartDateTime: string;
  status: AppointmentStatus;
  cancellationReason: CancellationReason | null;
  type: AvailabilityType;
  doctorId: string;
  doctorName: string;
  // muda quando o médico troca a foto; null = sem foto (ausente num backend antigo)
  doctorPhotoVersion?: number | null;
}

interface GetPatientAppointmentsOutput {
  items: PatientAppointmentOutput[];
  page: number;
  pageSize: number;
  totalCount: number;
}

// o backend recusa cancelamento do paciente com menos de 24h de antecedência
export const PATIENT_CANCEL_NOTICE_MS = 24 * 60 * 60 * 1000;

const PAGE_SIZE = 100;

const toMyAppointment = (item: PatientAppointmentOutput, now: number): MyAppointment => {
  const [date, time] = item.localStartDateTime.split(" ");

  return {
    id: String(item.appointmentId),
    doctorId: item.doctorId,
    doctorName: item.doctorName,
    // a versão muda quando o médico troca a foto no portal: o endereço novo não reaproveita a foto antiga
    // do cache (puxar para atualizar já traz a nova). Sem foto ficam as iniciais; backend antigo sem o
    // campo: endereço por sessão do app, como antes
    doctorImage:
      item.doctorPhotoVersion === null
        ? undefined
        : doctorPhotoUrl(item.doctorId, item.doctorPhotoVersion),
    date,
    time,
    meetingCode: item.meetingCode,
    startDateTime: item.startDateTime,
    endDateTime: item.endDateTime,
    consultationType: item.type === "Online" ? ConsultationType.TELEMEDICINE : ConsultationType.IN_PERSON,
    status: item.status,
    cancellationReason: item.cancellationReason ?? undefined,
    cancellable:
      CANCELLABLE_STATUSES.includes(item.status) &&
      Date.parse(item.startDateTime) - now >= PATIENT_CANCEL_NOTICE_MS,
  };
};

export async function getMyAppointments(): Promise<MyAppointment[]> {
  const output = await request<GetPatientAppointmentsOutput>("/api/appointments/me", {
    query: { filter: "All", pageSize: PAGE_SIZE },
  });

  const now = Date.now();

  return output.items.map((item) => toMyAppointment(item, now));
}

export async function cancelAppointment(appointmentId: string): Promise<void> {
  await request<void>(`/api/appointments/${appointmentId}/status`, {
    method: "PATCH",
    body: { status: "Canceled" },
  });
}

export const isCancelTooLate = (error: unknown): boolean => error instanceof ApiError && error.status === 409;
