import { ApiError, request } from "@/shared/api/http";

// Só motivos predefinidos, sem texto livre: o paciente não envia dados de saúde num relato.
export const ISSUE_REASONS = [
  "DoctorNoShow",
  "CallDropped",
  "AudioOrVideoProblem",
  "DoctorLate",
  "EndedEarly",
] as const;

export type IssueReason = (typeof ISSUE_REASONS)[number];

export interface AppointmentIssue {
  id: number;
  appointmentId: number;
  reason: IssueReason;
  status: "Open" | "Resolved";
  resolution: "PayoutReleased" | "PatientRefunded" | null;
}

/**
 * Busca o relato do paciente para a consulta. Devolve null quando ele ainda não relatou nada.
 */
export async function getMyAppointmentIssue(appointmentId: number | string): Promise<AppointmentIssue | null> {
  try {
    return await request<AppointmentIssue>(`/api/appointments/${appointmentId}/issue`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/**
 * Relata um problema numa teleconsulta paga. O repasse ao médico fica retido até a plataforma analisar.
 */
export async function reportAppointmentIssue(appointmentId: number | string, reason: IssueReason): Promise<AppointmentIssue> {
  return request<AppointmentIssue>(`/api/appointments/${appointmentId}/issue`, {
    method: "POST",
    body: { reason },
  });
}
