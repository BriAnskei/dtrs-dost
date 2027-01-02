import type { QueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY } from "../../../context/currentUser/use-current-user";
import {
  adminDashboardKeys,
  superAdminDashboardKeys,
} from "../constants/dashboard-query-keys";
import {
  DIVISION_ROUTED_DOCUMENT_KEYS,
  documentQueryKeys,
} from "../constants/document-query-keys";
import { notificationQueryKeys } from "../constants/notification-query-keys";
import { userQueryKeys } from "../constants/user-query-keys";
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
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
      superAdminDashboardKeys.monthlyDocumentCounts,
    ],
  },

  incoming_created_from_queue: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.queues.extracted(),
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
      superAdminDashboardKeys.monthlyDocumentCounts,
    ],
  },

  incoming_status_changed: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.statusHistories(),
      documentQueryKeys.incoming.activities(),
      superAdminDashboardKeys.documentStatistics,
    ],
  },

  // Outgoing documents
  outgoing_created: {
    queryKeys: [
      documentQueryKeys.outgoing.all,
      documentQueryKeys.outgoing.detail(),
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
      superAdminDashboardKeys.monthlyDocumentCounts,
    ],
  },

  outgoing_status_changed: {
    queryKeys: [
      documentQueryKeys.outgoing.all,
      documentQueryKeys.outgoing.detail(),
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
    ],
  },

  outgoing_document_distributed: {
    queryKeys: [
      documentQueryKeys.division.outgoing.all,
      documentQueryKeys.division.outgoing.details(),
    ],
  },

  // Main office assignments
  main_office_assignment_created: {
    queryKeys: [
      documentQueryKeys.incoming.assignments(),
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.activities(),
      documentQueryKeys.incoming.assignedDivisionNoticeCounts(),
      superAdminDashboardKeys.assignments,
      adminDashboardKeys.assignments,
    ],
  },

  main_office_assignment_action_submitted: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.audits.all,
      documentQueryKeys.incoming.activities(),
      documentQueryKeys.incoming.assignments(),
      superAdminDashboardKeys.assignments,
      adminDashboardKeys.assignments,
    ],
  },

  // Division assignments
  division_assignment_created: {
    queryKeys: [
      documentQueryKeys.division.incoming.assignments(),
      documentQueryKeys.division.incoming.details(),
      documentQueryKeys.incoming.activities(),
    ],
  },

  division_assignment_action_submitted: {
    queryKeys: [
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.activities(),

      documentQueryKeys.incoming.assignments(),

      documentQueryKeys.division.incoming.details(),
      documentQueryKeys.division.incoming.assignments(),
      superAdminDashboardKeys.assignments,
      adminDashboardKeys.assignments,
      adminDashboardKeys.divisionDocumentCounts,
    ],
  },

  division_assignment_acknowledged: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.assignments(),
      documentQueryKeys.incoming.activities(),
      documentQueryKeys.incoming.assignedDivisionNoticeCounts(),
      superAdminDashboardKeys.assignments,
      adminDashboardKeys.assignments,
      adminDashboardKeys.divisionDocumentCounts,
    ],
  },

  // User-specific
  user_access_control_changed: {
    queryKeys: [
      CURRENT_USER_QUERY_KEY,
      userQueryKeys.users(),
      userQueryKeys.divisions(),
      userQueryKeys.disabledUsers(),
    ],
  },

  // Queue
  queue_document_created: {
    queryKeys: [documentQueryKeys.queues.extracted()],
  },

  queue_document_approved: {
    queryKeys: [
      documentQueryKeys.queues.myExtracted(),
      documentQueryKeys.queues.receiverDetails(),
    ],
  },

  queue_document_invalidated: {
    queryKeys: [
      documentQueryKeys.queues.myExtracted(),
      documentQueryKeys.queues.receiverDetails(),
    ],
  },

  // Division documents
  document_routed: {
    queryKeys: [DIVISION_ROUTED_DOCUMENT_KEYS],
  },

  document_unrouted: {
    queryKeys: [DIVISION_ROUTED_DOCUMENT_KEYS],
  },

  division_document_status_changed: {
    queryKeys: DIVISION_ROUTED_DOCUMENT_KEYS,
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
    queryClient.invalidateQueries({
      queryKey: notificationQueryKeys.unread,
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
