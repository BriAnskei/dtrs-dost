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

export interface AdminDashboardDocumentStatusCountRaw {
  incoming_pending: string;
  incoming_ongoing: string;
  incoming_complete: string;
  outgoing_for_release: string;
  outgoing_released: string;
  outgoing_completed: string;
}
