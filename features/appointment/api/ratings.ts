import { request } from "@/shared/api/http";

export async function rateDoctor(doctorId: string, rating: number): Promise<void> {
  await request<void>(`/api/v1/Rate/me/ratings/${doctorId}`, {
    method: "PUT",
    body: { ratePoint: rating },
  });
}
