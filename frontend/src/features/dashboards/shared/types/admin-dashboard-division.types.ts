export interface DashboardDateFilter {
  startDate?: string;
  endDate?: string;
}

export interface DivisionDocumentCount {
  division_id: string;
  division_name: string;
  total_routed: number;
  total_assignments: number;
  pending: number;
  ongoing: number;
  complete: number;
}

export interface AdminDashboardDivisionCountResponse {
  period: {
    startDate: string;
    endDate: string;
  };
  divisions: DivisionDocumentCount[];
}
