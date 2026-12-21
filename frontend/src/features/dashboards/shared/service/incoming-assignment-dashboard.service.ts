import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type {
  AdminDashboardDivisionCountResponse,
  DashboardDateFilter,
} from "../types/admin-dashboard-division.types";
import type {
  FindSuperAdminDashboardAssignmentsParams,
  SuperAdminDashboardAssignment,
} from "../types/incoming-assignment-dashbaord.type";
export const sharedAdminDashboardService = {
  async findAllAssignments(
    params: FindSuperAdminDashboardAssignmentsParams,
  ): Promise<PaginatedResponse<SuperAdminDashboardAssignment>> {
    const response = await apiClient.get<
      PaginatedResponse<SuperAdminDashboardAssignment>
    >("/dashboard/assignments", {
      params: {
        ...params,
        statuses: params.statuses?.join(","),
      },
    });

    return response.data;
  },

  async getDivisionDocumentCounts(
    filters?: DashboardDateFilter,
  ): Promise<AdminDashboardDivisionCountResponse> {
    const { data } = await apiClient.get<AdminDashboardDivisionCountResponse>(
      "/dashboard/division/document-counts",
      {
        params: filters,
      },
    );

    return data;
  },
};
