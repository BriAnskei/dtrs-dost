export interface DashboardDocumentCountResult {
  incomingActiveCount: number;
  outgoingActiveCount: number;
  incomingArchivedCount: number;
  outgoingArchivedCount: number;
}

export interface DashboardDocumentStatistics {
  totalDocuments: number;
  incomingDocuments: number;
  outgoingDocuments: number;
  archivedDocuments: number;
}
