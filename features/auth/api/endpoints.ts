import { REFRESH_PATH } from "@/shared/api/http";

export const AuthEndpoints = {
  LOGIN: "/api/auth/login",
  REFRESH: REFRESH_PATH,
  LOGOUT: "/api/auth/logout",
} as const;
