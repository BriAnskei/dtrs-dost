import type { NotificationType } from "../../features/realtime/types/notification-socket.types";

export interface NotificationChangedPayload {
  notificationId: string;
  type: NotificationType;
}

export type NotificationSocketStatus = "connecting" | "connected" | "disconnected";
