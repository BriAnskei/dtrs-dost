export interface SuperAdminDashboardMonthlyDocumentCount {
  month: number;
  monthName: string;
  totalCount: number;
  incomingCount: number;
  outgoingCount: number;
}

export interface SuperAdminDashboardMonthlyDocumentCountResult {
  year: number;
  monthlyCounts: SuperAdminDashboardMonthlyDocumentCount[];
}
