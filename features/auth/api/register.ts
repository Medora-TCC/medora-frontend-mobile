import { ApiError, persistSession, request } from "@/shared/api/http";

export type Sex = "Male" | "Female" | "Intersex" | "Unknown";
export type Race = "White" | "Black" | "Yellow" | "Brown" | "Indigenous" | "None";

export interface RegisterPatientInput {
  fullName: string;
  // só dígitos
  cpf: string;
  // "yyyy-MM-dd"
  birthDate: string;
  // só dígitos, com DDD
  phone: string;
  sex: Sex;
  race: Race;
  email: string;
  password: string;
}

interface RegisterPatientOutput {
  message: string;
  data: { userId: string };
}

interface VerifyEmailOutput {
  userId: string;
  accessToken: string;
  refreshToken: string;
}

type ProblemDetails = { type?: string; detail?: string; Erros?: string[] };

export async function registerPatient(input: RegisterPatientInput): Promise<{ userId: string }> {
  const output = await request<RegisterPatientOutput>("/api/Patient", {
    method: "POST",
    auth: false,
    body: {
      ...input,
      nationality: "BR",
    },
  });

  return { userId: output.data.userId };
}

export async function verifyEmail(userId: string, code: string): Promise<void> {
  const output = await request<VerifyEmailOutput>("/api/mfa/config/authenticator/verify-email", {
    method: "POST",
    auth: false,
    body: { userId, code },
  });

  await persistSession(output);
}

export async function resendVerificationEmail(identifier: string): Promise<void> {
  await request<void>("/api/mfa/config/authenticator/resend-email", {
    method: "POST",
    auth: false,
    query: { ids: identifier },
  });
}

export type VerifyEmailProblem = "wrong" | "expired";

export function verifyEmailProblem(error: unknown): VerifyEmailProblem | null {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 403) return "wrong";
  if (error.status === 404) return "expired";
  return null;
}

export function registerErrorMessage(error: unknown): string | null {
  if (!(error instanceof ApiError) || error.status !== 400) return null;

  const body = error.body as ProblemDetails | null;

  if (body?.Erros?.length) return body.Erros.join("\n");

  return body?.detail ?? null;
}
