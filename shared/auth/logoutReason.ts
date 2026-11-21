// Por que a sessão terminou sem o usuário pedir: a tela de login mostra o aviso uma vez e esquece.
// "inactivity": 30 min sem mexer no app; "sessionEnded": a sessão deixou de valer (derrubada pelo
// suporte, expirou ou a conta foi desativada).
export type LogoutReason = "inactivity" | "sessionEnded";

let pending: LogoutReason | null = null;

export function setLogoutReason(reason: LogoutReason | null): void {
  pending = reason;
}

export function peekLogoutReason(): LogoutReason | null {
  return pending;
}
