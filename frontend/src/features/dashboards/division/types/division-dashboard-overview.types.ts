export interface DivisionDashboardDateFilterParams {
  startDate?: string;
  endDate?: string;
}

export interface DivisionDashboardDateRange {
  startDate: string;
  endDate: string;
}

export interface DivisionDashboardSummary {
  date_range: DivisionDashboardDateRange;
  pending_assignments: number;
  routed_incoming_documents: number;
  completed_assignments: number;
  average_turnaround_days: number | null;
}

export interface DivisionDashboardAssignmentCounts {
  date_range: DivisionDashboardDateRange;
  total_assignments: number;
  pending_assignments: number;
  ongoing_assignments: number;
  completed_assignments: number;
}

export interface FindPendingDivisionNoticesParams {
  limit?: number;
  cursor?: string;
}

export interface DivisionPendingNotice {
  id: string;
  subject: string;
  code: string;
  notice_of_action: string;
  created_at: string;
}
