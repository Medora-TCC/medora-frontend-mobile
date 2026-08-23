import { setMfaToken } from "@/features/auth/state/mfaSession";
import { ApiError, clearSession, persistSession, request } from "@/shared/api/http";
import { readTrustedDeviceToken } from "@/shared/auth/secureTokenStorage";
import { AuthEndpoints } from "./endpoints";

export interface LoginInput {
  email: string;
  password: string;
}

// cai aqui se não tem cookie trusted-device-id
interface LoginRequestBody extends LoginInput {
  deviceId?: string;
}

interface LoginOutput {
  accessToken: string;
  refreshToken: string;
}

export type LoginResult = { kind: "success" } | { kind: "mfaRequired" };

type MfaProblemDetails = { type?: string; mfa_token?: string };

const isMfaRequired = (error: unknown): error is ApiError =>
  error instanceof ApiError &&
  error.status === 403 &&
  (error.body as MfaProblemDetails | null)?.type === "mfa_required";

export async function login(input: LoginInput): Promise<LoginResult> {
  const body: LoginRequestBody = {
    ...input,
    deviceId: (await readTrustedDeviceToken()) ?? undefined,
  };

  try {
    const output = await request<LoginOutput>(AuthEndpoints.LOGIN, {
      method: "POST",
      body,
      auth: false,
    });

    await persistSession(output);

    return { kind: "success" };
  } catch (error) {
    if (isMfaRequired(error)) {
      const mfaToken = (error.body as MfaProblemDetails).mfa_token;

      if (!mfaToken) throw error;

      setMfaToken(mfaToken);

      return { kind: "mfaRequired" };
    }

    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    await request<void>(AuthEndpoints.LOGOUT, { method: "POST" });
  } finally {
    setMfaToken(null);
    await clearSession();
  }
}
