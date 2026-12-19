export interface OutgoingDocumentRoutedDivision {
  id: string;
  division_id: string;
  division_name: string;
  routed_at: string;
}

export interface AssignOutgoingDocumentToDivisionRequest {
  divisionId: string;
}
