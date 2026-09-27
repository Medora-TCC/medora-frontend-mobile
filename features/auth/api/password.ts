import { ApiError, request } from "@/shared/api/http";
import { AuthEndpoints } from "./endpoints";

export interface ResetPasswordInput {
  email: string;
  code: string;
  newPassword: string;
}

export type ResetCodeProblem = "wrong" | "expired";

type ProblemDetails = { type?: string };

export function resetCodeProblem(error: unknown): ResetCodeProblem | null {
  if (!(error instanceof ApiError) || error.status !== 403) return null;

  const type = (error.body as ProblemDetails | null)?.type;

  if (type === "mfa_incorrect_token") return "wrong";
  if (type === "mfa_verification_failure") return "expired";

  return null;
}

export async function forgotPassword(email: string): Promise<void> {
  await request<void>(AuthEndpoints.FORGOT_PASSWORD, {
    method: "POST",
    body: { email },
    auth: false,
  });
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  await request<void>(AuthEndpoints.RESET_PASSWORD, {
    method: "POST",
    body: { email: input.email, resetCode: input.code, newPassword: input.newPassword },
    auth: false,
  });
}
