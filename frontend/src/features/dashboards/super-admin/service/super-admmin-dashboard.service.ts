import { apiClient } from "../../../../lib/api-client";
import type { DashboardDateRangeFilter } from "../../shared/types/date-range-type";
import type { SuperAdminUserStatistics } from "../types/super-admin-dashboard.statistics.type";
import type { SuperAdminDashboardDocumentStatistics } from "../types/super-admin-dashboard-document-statistics.type";
import type { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.type";

export const superAdminDashboardService = {
  async getUserStatistics(): Promise<SuperAdminUserStatistics> {
    const { data } = await apiClient.get<SuperAdminUserStatistics>(
      "/dashboard/sp/users/statistics",
    );

    return data;
  },
  async getDocumentStatistics(
    params?: DashboardDateRangeFilter,
  ): Promise<SuperAdminDashboardDocumentStatistics> {
    const { data } = await apiClient.get<SuperAdminDashboardDocumentStatistics>(
      "/dashboard/sp/documents/statistics",
      { params },
    );

    return data;
  },

  async getMonthlyDocumentCounts(): Promise<SuperAdminDashboardMonthlyDocumentCountResult> {
    const { data } = await apiClient.get<SuperAdminDashboardMonthlyDocumentCountResult>(
      "/dashboard/sp/documents/monthly-statistics",
    );

    return data;
  },
};
