import { request } from "@/shared/api/http";

export interface ServerNotification {
  id: number;
  title: string;
  content: string;
  // AppointmentConfirmed, AppointmentCanceled, AppointmentRescheduleNeeded, AppointmentRemminder, AppointmentCompleted, PaymentRefunded...
  category: string;
  appointmentId: number | null;
  createdAt: string;
  isRead: boolean;
}

interface NotificationListOutput {
  items: ServerNotification[];
  unreadCount: number;
}

const NOTIFICATIONS_PATH = "/api/v1/notifications";

// do mais recente para o mais antigo
export const listNotifications = (pageSize = 30) =>
  request<NotificationListOutput>(NOTIFICATIONS_PATH, { query: { page: 1, pageSize } });

export const markAllNotificationsRead = () => request<void>(`${NOTIFICATIONS_PATH}/read-all`, { method: "POST" });

export const registerPushDevice = (token: string, platform: "android" | "ios") =>
  request<void>(`${NOTIFICATIONS_PATH}/push-devices`, { method: "PUT", body: { token, platform } });

export const unregisterPushDevice = (token: string, platform: "android" | "ios") =>
  request<void>(`${NOTIFICATIONS_PATH}/push-devices`, { method: "DELETE", body: { token, platform } });
