export const notificationQueryKeys = {
  all: ["notifications"] as const,

  lists: () => [...notificationQueryKeys.all, "list"] as const,

  list: (filters?: Record<string, unknown>) =>
    [...notificationQueryKeys.lists(), filters] as const,

  unread: () => [...notificationQueryKeys.all, "unread"] as const,

  detail: (notificationId: string) =>
    [...notificationQueryKeys.all, "detail", notificationId] as const,
};
