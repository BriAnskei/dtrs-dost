export interface IncomingDocumentActivityMetadata {
  previousStatus?: string;
  newStatus?: string;

  assignmentId?: string;

  officeType?: "MAIN" | "DIVISION";

  divisionId?: string;
  divisionName?: string;

  noticeOfAction?: string;
  actionTaken?: string;
}
