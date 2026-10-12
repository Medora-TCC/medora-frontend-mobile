import { request } from "@/shared/api/http";

import type { InitiateMfaOutput } from "./mfa";

const CREATE_ACTION = "CreateBackupCodes";

interface VerifyMfaOutput {
  isVerified: boolean;
  mfaToken: string;
}

interface CreateRecoveryCodesOutput {
  recoveryCodes: string[];
}

export async function requestRecoveryCodesChallenge(): Promise<InitiateMfaOutput> {
  return request<InitiateMfaOutput>("/api/mfa", {
    method: "POST",
    body: { action: CREATE_ACTION },
  });
}

export async function createRecoveryCodes(verificationCode: string): Promise<string[]> {
  const { mfaToken } = await request<VerifyMfaOutput>("/api/mfa/verify", {
    method: "POST",
    body: { code: verificationCode, rememberDevice: false, action: CREATE_ACTION },
  });

  const output = await request<CreateRecoveryCodesOutput>("/api/recovery-codes/create", {
    method: "POST",
    body: { mfaToken },
  });

  return output.recoveryCodes;
}
