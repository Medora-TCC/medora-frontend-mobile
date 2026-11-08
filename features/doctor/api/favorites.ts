import { request } from "@/shared/api/http";

// Favoritos ficam no servidor e só o próprio paciente vê (LGPD: dado de saúde);
// desmarcar apaga o registro
const FAVORITES_PATH = "/api/Patient/me/favorites";

export async function listFavoriteDoctorIds(): Promise<Set<string>> {
  const output = await request<{ doctorIds: string[] }>(FAVORITES_PATH);
  return new Set(output.doctorIds);
}

export const setFavorite = (doctorId: string, favorite: boolean) =>
  request<void>(`${FAVORITES_PATH}/${doctorId}`, { method: favorite ? "PUT" : "DELETE" });
