/**
 * Dashboard query-key prefixes invalidated by realtime notification events.
 *
 * Keys are scoped by viewer role: the first segment is the role
 * (`super-admin`, `admin`, `division`, `receiver`), so a notification event
 * can invalidate an entire role's dashboard cache at once — e.g.
 * `queryClient.invalidateQueries({ queryKey: ["super-admin"] })` refetches
 * every super-admin dashboard query.
 *
 * Every entry is a prefix, so it also refetches any cache key built on it
 * (e.g. `["super-admin", "document-statistics"]` refetches
 * `["super-admin", "document-statistics", params]`).
 */
export const superAdminDashboardKeys = {
  userStatistics: ["super-admin", "user-statistic"] as const,
  documentStatistics: ["super-admin", "document-statistics"] as const,
  monthlyDocumentCounts: ["super-admin", "monthly-document-counts"] as const,
  assignments: ["super-admin", "assignments"] as const,
};

export const adminDashboardKeys = {
  documentCounts: ["admin", "document-counts"] as const,
  documentStatusCounts: ["admin", "document-status-counts"] as const,
  divisionDocumentCounts: ["admin", "division-document-counts"] as const,
  assignments: ["admin", "assignments"] as const,
};

export const divisionDashboardKeys = {
  metric: ["division", "metric"] as const,
  assignmentCounts: ["division", "assignment-counts"] as const,
  assignments: ["division", "assignments"] as const,
  pendingNotices: ["division", "pending-notices"] as const,
};

export const receiverDashboardKeys = {
  extractedQueueStatistics: ["receiver", "extracted-queue-statistics"] as const,
  uploadActivity: ["receiver", "upload-activity"] as const,
};
