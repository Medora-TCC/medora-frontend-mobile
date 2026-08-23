// OWASP Authentication Cheat Sheet — comprimento 8..64+, sem regras de composição
// obrigatórias, aceitar Unicode imprimível.
export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

export type PasswordStrength = "weak" | "fair" | "strong";

export type PasswordError = "too_short" | "too_long" | "control_chars";

export interface PasswordEvaluation {
  valid: boolean;
  errors: PasswordError[];
  strength: PasswordStrength;
}

const CONTROL_CHARS = /[\x00-\x1F\x7F]/;

export function evaluatePassword(input: string): PasswordEvaluation {
  const errors: PasswordError[] = [];
  if (input.length < MIN_LENGTH) errors.push("too_short");
  if (input.length > MAX_LENGTH) errors.push("too_long");
  if (CONTROL_CHARS.test(input)) errors.push("control_chars");

  const variety =
    (/[a-z]/.test(input) ? 1 : 0) +
    (/[A-Z]/.test(input) ? 1 : 0) +
    (/\d/.test(input) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(input) ? 1 : 0);

  let strength: PasswordStrength = "weak";
  if (input.length >= 12 && variety >= 3) strength = "strong";
  else if (input.length >= 10 && variety >= 2) strength = "fair";

  return { valid: errors.length === 0, errors, strength };
}
