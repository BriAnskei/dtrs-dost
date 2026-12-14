export type OfficeType = "MAIN" | "DIVISION";

export type AssignmentStatus = "PENDING" | "ONGOING" | "COMPLETE";

export type AssignmentSort = "NEWEST" | "OLDEST";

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

export interface DashboardAssignmentActionTaken {
  description: string;
  submitted_at: string;
  submitted_by: DashboardAssignmentUser | null;
}

export interface DashboardAssignmentIncomingDocument {
  id: string;
  tracking_sequence: string;
  subject: string;
  document_from: string;
  recipient: string;
  date_received: string;
  status: "pending" | "ongoing" | "complete";
  created_at: string;
  archived_at: string | null;
  document_file: DashboardAssignmentDocumentFile | null;
  /**
   * Not returned by the API yet. The expanded view shows it only when present,
   * so it is safe to add `summary` to the endpoint's select whenever you like.
   */
  summary?: string | null;
}

export interface SuperAdminDashboardAssignment {
  id: string;
  office_type: OfficeType;
  status: AssignmentStatus;
  notice_of_action: string;
  notice_description: string | null;
  created_at: string;
  created_by: DashboardAssignmentUser | null;
  division: DashboardAssignmentDivision | null;
  action_taken: DashboardAssignmentActionTaken | null;
  incoming_document: DashboardAssignmentIncomingDocument;
}

export interface SuperAdminDashboardAssignmentFilters {
  officeType?: OfficeType;
  statuses?: AssignmentStatus[];
  sort?: AssignmentSort;
  limit?: number;
}

export type FindSuperAdminDashboardAssignmentsParams =
  SuperAdminDashboardAssignmentFilters & {
    cursor?: string;
  };
