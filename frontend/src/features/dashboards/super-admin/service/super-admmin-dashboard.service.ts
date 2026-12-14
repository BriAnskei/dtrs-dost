import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type { SuperAdminUserStatistics } from "../types/super-admin-dashboard.statistics.type";
import type {
  FindSuperAdminDashboardAssignmentsParams,
  SuperAdminDashboardAssignment,
} from "../types/super-admin-dashboard-assignment.type";
import type {
  SuperAdminDashboardDateFilter,
  SuperAdminDashboardDocumentStatistics,
} from "../types/super-admin-dashboard-document-statistics.type";
import type { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.type";

export const superAdminDashboardService = {
  async getUserStatistics(): Promise<SuperAdminUserStatistics> {
    const { data } = await apiClient.get<SuperAdminUserStatistics>(
      "/dashboard/sp/users/statistics",
    );

    return data;
  },
  async getStatistics(
    params?: SuperAdminDashboardDateFilter,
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

  async findAllAssignments(
    params: FindSuperAdminDashboardAssignmentsParams,
  ): Promise<PaginatedResponse<SuperAdminDashboardAssignment>> {
    const response = await apiClient.get<
      PaginatedResponse<SuperAdminDashboardAssignment>
    >("/dashboard/sp/assignments", {
      params: {
        ...params,
        statuses: params.statuses?.join(","),
      },
    });

    return response.data;
  },
};
