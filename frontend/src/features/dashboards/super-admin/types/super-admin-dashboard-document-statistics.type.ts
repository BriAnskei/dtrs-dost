export interface SuperAdminDashboardDocumentStatistics {
  totalDocuments: number;
  incomingDocuments: number;
  outgoingDocuments: number;
  archivedDocuments: number;
}

export interface SuperAdminDashboardDateFilter {
  startDate?: string;
  endDate?: string;
}
