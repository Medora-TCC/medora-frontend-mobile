import { request } from "@/shared/api/http";

export interface ConsentTerm {
  id: number;
  title: string;
  content: string;
  version: string;
}

export interface TelemedicineConsentStatus {
  accepted: boolean;
  // falso quando a consulta já não aceita o termo (encerrada, cancelada) ou não há termo vigente
  canAccept: boolean;
  acceptedAt: string | null;
  term: ConsentTerm | null;
}

/**
 * Situação do termo de telemedicina da consulta. Quando ainda não foi aceito, vem com o termo vigente.
 */
export async function getTelemedicineConsent(appointmentId: number | string): Promise<TelemedicineConsentStatus> {
  return request<TelemedicineConsentStatus>(`/api/appointments/${appointmentId}/telemedicine-consent`);
}

/**
 * Registra o aceite do termo vigente. O servidor guarda a versão, o IP e o aparelho de quem aceitou.
 */
export async function acceptTelemedicineConsent(appointmentId: number | string): Promise<void> {
  await request<void>(`/api/appointments/${appointmentId}/telemedicine-consent`, { method: "POST" });
}
