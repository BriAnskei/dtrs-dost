export interface AdminDashboardDocumentStatusCountResult {
  incoming: {
    pending: number;
    ongoing: number;
    complete: number;
    total: number;
  };
  outgoing: {
    forRelease: number;
    released: number;
    completed: number;
    total: number;
  };
  totalDocuments: number;
}
