import { apiClient } from "../../../../lib/api-client";
import type { DashboardDateRangeFilter } from "../../shared/types/date-range-type";
import type { AdminDashboardDocumentStatusCountResult } from "../types/admin-dashboard-documentstatus-count-result";
import type { AdminDashboardDocumentCountResult } from "../types/admin-metric-card-types";

export const adminDashboardDocumentService = {
  async getDocumentCounts(
    filters?: DashboardDateRangeFilter,
  ): Promise<AdminDashboardDocumentCountResult> {
    const { data } = await apiClient.get<AdminDashboardDocumentCountResult>(
      "/admin/dashboard/documents/counts",
      {
        params: filters,
      },
    );

    return data;
  },

  async getDocumentStatusCounts(
    filters?: DashboardDateRangeFilter,
  ): Promise<AdminDashboardDocumentStatusCountResult> {
    const { data } = await apiClient.get<AdminDashboardDocumentStatusCountResult>(
      "/admin/dashboard/documents/status-counts",
      {
        params: filters,
      },
    );

    return data;
  },
};
