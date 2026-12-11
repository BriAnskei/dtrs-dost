import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import { NotificationService } from "../../service/notification.service";
import type { NotificationResponse } from "../../types/notification.type";

type NotificationPages = InfiniteData<PaginatedResponse<NotificationResponse>>;

const NOTIFICATIONS_KEY = ["notifications"] as const;

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => NotificationService.markAsRead(id),

    // Flip the row instantly in every cached list (all / unread / by type).
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_KEY });

      const snapshots = queryClient.getQueriesData<NotificationPages>({
        queryKey: NOTIFICATIONS_KEY,
      });

      const readAt = new Date().toISOString();

      queryClient.setQueriesData<NotificationPages>(
        { queryKey: NOTIFICATIONS_KEY },
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((notification) =>
                notification.id === id
                  ? { ...notification, isRead: true, readAt }
                  : notification,
              ),
            })),
          },
      );

      return { snapshots };
    },

    onError: (_error, _id, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },

    // Reconcile with the server (this also drops the row from "Unread" lists).
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
}
