import { getMfaToken, setMfaToken } from "@/features/auth/state/mfaSession";
import { ApiError, persistSession, request } from "@/shared/api/http";
import {
  clearTrustedDeviceToken,
  saveTrustedDeviceToken,
} from "@/shared/auth/secureTokenStorage";

export const MfaEndpoints = {
  INITIATE: "/api/mfa",
  VERIFY: "/api/mfa/auth/verify",
  USE_RECOVERY_CODE: "/api/recovery-codes/use",
} as const;

const LOGIN_ACTION = "Login";

export interface InitiateMfaOutput {
  useAuthenticationApp: boolean;
  sentTo: string | null;
}

interface VerifyMfaOutput {
  accessToken: string;
  refreshToken: string;
  trustedDeviceToken: string | null;
}

interface UseRecoveryCodeOutput {
  acessToken: string;
  refreshToken: string;
}

export class MfaSessionExpiredError extends Error {
  constructor() {
    super("MFA session expired");
    this.name = "MfaSessionExpiredError";
  }
}

const requireMfaToken = (): string => {
  const token = getMfaToken();

  if (!token) throw new MfaSessionExpiredError();

  return token;
};

const isExpiredSession = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 401 && error.body === null;

const withMfaErrors = async <T>(call: () => Promise<T>): Promise<T> => {
  try {
    return await call();
  } catch (error) {
    if (isExpiredSession(error)) {
      setMfaToken(null);
      throw new MfaSessionExpiredError();
    }

    throw error;
  }
};

export async function initiateMfa(): Promise<InitiateMfaOutput> {
  const token = requireMfaToken();

  return withMfaErrors(() =>
    request<InitiateMfaOutput>(MfaEndpoints.INITIATE, {
      method: "POST",
      body: { action: LOGIN_ACTION },
      token,
    }),
  );
}

export async function verifyMfa(code: string, rememberDevice: boolean): Promise<void> {
  const token = requireMfaToken();

  const output = await withMfaErrors(() =>
    request<VerifyMfaOutput>(MfaEndpoints.VERIFY, {
      method: "POST",
      body: { code, rememberDevice },
      token,
    }),
  );

  await persistSession(output);

  if (output.trustedDeviceToken) {
    await saveTrustedDeviceToken(output.trustedDeviceToken);
  } else if (!rememberDevice) {
    await clearTrustedDeviceToken();
  }

  setMfaToken(null);
}

export async function verifyRecoveryCode(backupCode: string): Promise<void> {
  const token = requireMfaToken();

  const output = await withMfaErrors(() =>
    request<UseRecoveryCodeOutput>(MfaEndpoints.USE_RECOVERY_CODE, {
      method: "POST",
      body: { backupCode },
      token,
    }),
  );

  await persistSession({ accessToken: output.acessToken, refreshToken: output.refreshToken });

  setMfaToken(null);
}
