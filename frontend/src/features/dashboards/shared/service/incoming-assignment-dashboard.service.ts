import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type {
  FindSuperAdminDashboardAssignmentsParams,
  SuperAdminDashboardAssignment,
} from "../types/incoming-assignment-dashbaord.type";
export const incomingAssignmentDashboardService = {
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
};
