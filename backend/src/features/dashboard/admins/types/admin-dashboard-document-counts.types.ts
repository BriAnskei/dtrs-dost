export interface AdminDashboardDocumentCountResult {
  totalDocumentCount: number;
  incomingDocumentCount: number;
  outgoingDocumentCount: number;
  pendingValidationCount: number;
}

export interface AdminDashboardDocumentCountRaw {
  incoming_count: string;
  outgoing_count: string;
  pending_validation_count: string;
}
