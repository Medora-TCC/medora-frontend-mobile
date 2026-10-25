import { ApiError, request } from "@/shared/api/http";
import { Patient, PatientProfileChanges } from "../types/patient";

interface PatientProfileOutput {
  patientId: string;
  fullName: string;
  socialName: string | null;
  email: string;
  cpf: string | null;
  // "yyyy-MM-dd"
  birthDate: string;
  phone: string;
  phone2: string | null;
  cnsNumber: string | null;
  memberSince: string;
}

type ProblemDetails = { detail?: string; Erros?: string[] };

const toPatient = (output: PatientProfileOutput): Patient => {
  const [year, month, day] = output.birthDate.split("-");
  const since = new Date(output.memberSince);

  return {
    id: output.patientId,
    name: output.fullName,
    socialName: output.socialName ?? undefined,
    email: output.email,
    cpf: output.cpf ?? undefined,
    birthDate: `${day}/${month}/${year}`,
    phone: output.phone,
    phone2: output.phone2 ?? undefined,
    cnsNumber: output.cnsNumber ?? undefined,
    memberSince: `${String(since.getMonth() + 1).padStart(2, "0")}/${since.getFullYear()}`,
  };
};

export async function getMyProfile(): Promise<Patient> {
  return toPatient(await request<PatientProfileOutput>("/api/Patient/me"));
}

export async function updateMyProfile(changes: PatientProfileChanges): Promise<void> {
  await request<void>("/api/Patient/me", {
    method: "PUT",
    body: {
      fullName: changes.name,
      socialName: changes.socialName ?? null,
      phone: changes.phone.replaceAll(/\D/g, ""),
      phone2: changes.phone2 ? changes.phone2.replaceAll(/\D/g, "") : null,
    },
  });
}

/**
 * Mensagem do servidor quando ele recusa os dados (telefone inválido, nome vazio...).
 */
export function updateProfileErrorMessage(error: unknown): string | null {
  if (!(error instanceof ApiError) || error.status !== 400) return null;

  const body = error.body as ProblemDetails | null;

  if (body?.Erros?.length) return body.Erros.join("\n");

  return body?.detail ?? null;
}
