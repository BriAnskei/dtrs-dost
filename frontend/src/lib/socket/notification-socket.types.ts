export interface NotificationChangedPayload {
  notificationId: string;
}

export type NotificationSocketStatus = "connecting" | "connected" | "disconnected";
