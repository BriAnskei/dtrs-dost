import { OfficeType } from "../../../document/incoming/entities/incoming-document-assignment.entity";
import { IncomingDocumentStatus } from "../../../document/incoming/entities/incoming-document-entity";
import { AssignmentStatus } from "../../../document/incoming/enums/assignment-status.enum";

export interface DashboardAssignmentUser {
  id: string;
  full_name: string;
  position: string | null;
  role: string;
}

export interface DashboardAssignmentDivision {
  id: string;
  division_name: string;
}

export interface DashboardAssignmentDocumentFile {
  id: string;
  code: string | null;
  file_name: string;
}

export interface DashboardAssignmentIncomingDocument {
  id: string;
  tracking_sequence: string;
  subject: string;
  document_from: string;
  recipient: string;
  date_received: string;
  status: IncomingDocumentStatus;
  created_at: Date;
  archived_at: Date | null;
  document_file: DashboardAssignmentDocumentFile | null;
}

export interface DashboardAssignmentActionTaken {
  description: string;
  submitted_at: Date;
  submitted_by: DashboardAssignmentUser | null;
}

export interface SuperAdminDashboardAssignmentResponse {
  id: string;
  office_type: OfficeType;
  status: AssignmentStatus;

  notice_of_action: string;
  notice_description: string | null;

  created_at: Date;
  created_by: DashboardAssignmentUser | null;

  division: DashboardAssignmentDivision | null;

  action_taken: DashboardAssignmentActionTaken | null;

  incoming_document: DashboardAssignmentIncomingDocument;
}
