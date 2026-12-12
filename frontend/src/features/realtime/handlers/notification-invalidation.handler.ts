import type { QueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY } from "../../../context/currentUser/use-current-user";
import { documentQueryKeys } from "../constants/document-query-keys";
import { notificationQueryKeys } from "../constants/notification-query-keys";
import type { NotificationType } from "../types/notification-socket.types";

type NotificationInvalidationConfig = {
  queryKeys: readonly (readonly unknown[])[];
};

const NOTIFICATION_INVALIDATION_MAP: Record<
  NotificationType,
  NotificationInvalidationConfig
> = {
  // Incoming documents
  incoming_created: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  incoming_created_from_queue: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  incoming_status_changed: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  // Outgoing documents
  outgoing_created: {
    queryKeys: [documentQueryKeys.outgoing.all, documentQueryKeys.audits.all],
  },

  outgoing_status_changed: {
    queryKeys: [documentQueryKeys.outgoing.all, documentQueryKeys.audits.all],
  },

  // Main office assignments
  main_office_assignment_created: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  main_office_assignment_action_submitted: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  // Division assignments
  division_assignment_created: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  division_assignment_action_submitted: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  // User-specific
  user_access_control_changed: {
    queryKeys: [CURRENT_USER_QUERY_KEY],
  },

  // Queue
  queue_document_created: {
    queryKeys: [documentQueryKeys.audits.all],
  },

  queue_document_approved: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  queue_document_invalidated: {
    queryKeys: [documentQueryKeys.audits.all],
  },

  // Division documents
  document_routed: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  document_unrouted: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },

  division_document_status_changed: {
    queryKeys: [documentQueryKeys.incoming.all, documentQueryKeys.audits.all],
  },
};

export async function invalidateNotificationRelatedQueries(
  queryClient: QueryClient,
  type: NotificationType,
): Promise<void> {
  const config = NOTIFICATION_INVALIDATION_MAP[type];

  const invalidations = [
    queryClient.invalidateQueries({
      queryKey: notificationQueryKeys.all,
    }),
  ];

  if (config) {
    for (const queryKey of config.queryKeys) {
      invalidations.push(
        queryClient.invalidateQueries({
          queryKey: [...queryKey],
        }),
      );
    }
  }

  await Promise.all(invalidations);
}
