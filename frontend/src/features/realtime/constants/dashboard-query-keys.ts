/**
 * Dashboard query-key prefixes invalidated by realtime notification events.
 *
 * Every entry is a prefix, so it also refetches any cache key built on it
 * (e.g. `["super-admin-dashboard-documents"]` refetches
 * `["super-admin-dashboard-documents", params]`).
 */
export const superAdminDashboardKeys = {
  documents: ["super-admin-dashboard-documents"] as const,
  monthlyDocuments: ["super-admin-dashboard-monthly-documents"] as const,
  assignments: ["super-admin-dashboard-assignments"] as const,
};

export const adminDashboardKeys = {
  divisionDocumentCounts: ["admin-dashboard-division-document-counts"] as const,
};
