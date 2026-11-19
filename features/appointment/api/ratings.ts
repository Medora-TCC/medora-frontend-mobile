import { request } from "@/shared/api/http";

export async function rateDoctor(doctorId: string, rating: number): Promise<void> {
  await request<void>(`/api/v1/Rate/me/ratings/${doctorId}`, {
    method: "PUT",
    body: { ratePoint: rating },
  });
}

export interface MyRating {
  doctorId: string;
  ratePoint: number;
}

// as notas que o paciente já deu, uma por médico
export const listMyRatings = () => request<MyRating[]>("/api/v1/Rate/me/ratings");
