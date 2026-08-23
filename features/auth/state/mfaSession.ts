let mfaToken: string | null = null;

export function getMfaToken(): string | null {
  return mfaToken;
}

export function setMfaToken(token: string | null): void {
  mfaToken = token;
}
