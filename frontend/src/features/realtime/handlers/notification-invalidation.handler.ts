import type { QueryClient } from "@tanstack/react-query";
import { CURRENT_USER_QUERY_KEY } from "../../../context/currentUser/use-current-user";
import {
  superAdminDashboardKeys,
  sharedDashboardKeys,
  adminDashboardKeys,
  divisionDashboardKeys,
  receiverDashboardKeys,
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
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
    ],
  },

  incoming_created_from_queue: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.queues.extracted(),
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
      superAdminDashboardKeys.monthlyDocumentCounts,
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
      receiverDashboardKeys.extractedQueueStatistics,
    ],
  },

  incoming_status_changed: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.statusHistories(),
      documentQueryKeys.incoming.activities(),
      superAdminDashboardKeys.documentStatistics,
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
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
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
    ],
  },

  outgoing_status_changed: {
    queryKeys: [
      documentQueryKeys.outgoing.all,
      documentQueryKeys.outgoing.detail(),
      documentQueryKeys.audits.all,
      superAdminDashboardKeys.documentStatistics,
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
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
      sharedDashboardKeys.assignments,
    ],
  },

  main_office_assignment_action_submitted: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.audits.all,
      documentQueryKeys.incoming.activities(),
      documentQueryKeys.incoming.assignments(),
      sharedDashboardKeys.assignments,
    ],
  },

  // Division assignments
  division_assignment_created: {
    queryKeys: [
      documentQueryKeys.division.incoming.assignments(),
      documentQueryKeys.division.incoming.details(),
      documentQueryKeys.incoming.activities(),
      sharedDashboardKeys.divisionDocumentCounts,
      divisionDashboardKeys.assignments,
      divisionDashboardKeys.assignmentCounts,
    ],
  },

  division_assignment_action_submitted: {
    queryKeys: [
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.activities(),

      documentQueryKeys.incoming.assignments(),

      documentQueryKeys.division.incoming.details(),
      documentQueryKeys.division.incoming.assignments(),
      sharedDashboardKeys.assignments,
      sharedDashboardKeys.divisionDocumentCounts,
      divisionDashboardKeys.assignments,
      divisionDashboardKeys.assignmentCounts,
    ],
  },

  division_assignment_acknowledged: {
    queryKeys: [
      documentQueryKeys.incoming.all,
      documentQueryKeys.incoming.details(),
      documentQueryKeys.incoming.assignments(),
      documentQueryKeys.incoming.activities(),
      documentQueryKeys.incoming.assignedDivisionNoticeCounts(),
      sharedDashboardKeys.assignments,
      sharedDashboardKeys.divisionDocumentCounts,
      divisionDashboardKeys.assignments,
      divisionDashboardKeys.assignmentCounts,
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
    queryKeys: [
      documentQueryKeys.queues.extracted(),
      receiverDashboardKeys.extractedQueueStatistics,
    ],
  },

  queue_document_approved: {
    queryKeys: [
      documentQueryKeys.queues.myExtracted(),
      documentQueryKeys.queues.receiverDetails(),
      receiverDashboardKeys.extractedQueueStatistics,
    ],
  },

  queue_document_invalidated: {
    queryKeys: [
      documentQueryKeys.queues.myExtracted(),
      documentQueryKeys.queues.receiverDetails(),
      receiverDashboardKeys.extractedQueueStatistics,
    ],
  },

  // Division documents
  document_routed: {
    queryKeys: [
      DIVISION_ROUTED_DOCUMENT_KEYS,
      adminDashboardKeys.documentCounts,
      divisionDashboardKeys.metric,
      divisionDashboardKeys.assignmentCounts,
    ],
  },

  document_unrouted: {
    queryKeys: [
      DIVISION_ROUTED_DOCUMENT_KEYS,
      adminDashboardKeys.documentCounts,
      divisionDashboardKeys.metric,
      divisionDashboardKeys.assignmentCounts,
    ],
  },

  division_document_status_changed: {
    queryKeys: [
      DIVISION_ROUTED_DOCUMENT_KEYS,
      adminDashboardKeys.documentCounts,
      adminDashboardKeys.documentStatusCounts,
      divisionDashboardKeys.metric,
      divisionDashboardKeys.assignmentCounts,
      divisionDashboardKeys.pendingNotices,
    ],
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
