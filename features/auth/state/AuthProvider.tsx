import { refreshSession, setSessionExpiredHandler } from "@/shared/api/http";
import { setLogoutReason, type LogoutReason } from "@/shared/auth/logoutReason";
import { readRefreshToken } from "@/shared/auth/secureTokenStorage";
import { createContext, PropsWithChildren, useCallback, useEffect, useState } from "react";
import { unregisterFromPush } from "@/features/notifications/push";
import { logout as logoutRequest } from "../api/auth";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export type AuthContextValue = {
  status: AuthStatus;
  isAuthenticated: boolean;
  signIn: () => void;
  /** reason: por que saiu sem pedir (ex.: inatividade); sem ele o login não mostra aviso. */
  signOut: (reason?: LogoutReason) => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        if (!(await readRefreshToken())) throw new Error("no session");
        await refreshSession();
        if (active) setStatus("authenticated");
      } catch {
        if (active) setStatus("unauthenticated");
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setStatus("unauthenticated"));
    return () => setSessionExpiredHandler(null);
  }, []);

  const signIn = useCallback(() => setStatus("authenticated"), []);

  const signOut = useCallback(async (reason?: LogoutReason) => {
    try {
      // tira o celular do push antes de o token de acesso deixar de valer
      await unregisterFromPush().catch(() => {});
      await logoutRequest();
    } finally {
      // gravado antes de trocar o status, que é o que leva à tela de login. Saiu porque quis: sem aviso,
      // mesmo que a sessão já tivesse caído
      setLogoutReason(reason ?? null);
      setStatus("unauthenticated");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ status, isAuthenticated: status === "authenticated", signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};
