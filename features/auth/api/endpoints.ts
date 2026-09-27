import { REFRESH_PATH } from "@/shared/api/http";

export const AuthEndpoints = {
  LOGIN: "/api/auth/login",
  REFRESH: REFRESH_PATH,
  LOGOUT: "/api/auth/logout",
  FORGOT_PASSWORD: "/api/auth/forgot-password",
  RESET_PASSWORD: "/api/auth/reset-password",
} as const;
