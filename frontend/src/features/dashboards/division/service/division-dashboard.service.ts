import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type {
  DivisionDashboardAssignment,
  GetDivisionDashboardAssignmentsParams,
} from "../types/division-dashboard-assignments.types";
import type {
  DivisionDashboardAssignmentCounts,
  DivisionDashboardDateFilterParams,
  DivisionDashboardSummary,
  DivisionPendingNotice,
  FindPendingDivisionNoticesParams,
} from "../types/division-dashboard-overview.types";

const DIVISION_DASHBOARD_ENDPOINT = "/division-dashboard";

export const divisionDashboardService = {
  async getMetric(
    params?: DivisionDashboardDateFilterParams,
    signal?: AbortSignal,
  ): Promise<DivisionDashboardSummary> {
    const { data } = await apiClient.get<DivisionDashboardSummary>(
      `${DIVISION_DASHBOARD_ENDPOINT}/summary`,
      { params, signal },
    );
    return data;
  },

  async getAssignmentCounts(
    params?: DivisionDashboardDateFilterParams,
    signal?: AbortSignal,
  ): Promise<DivisionDashboardAssignmentCounts> {
    const { data } = await apiClient.get<DivisionDashboardAssignmentCounts>(
      `${DIVISION_DASHBOARD_ENDPOINT}/assignment-counts`,
      { params, signal },
    );
    return data;
  },

  async getPendingNotices(
    params?: FindPendingDivisionNoticesParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<DivisionPendingNotice>> {
    const { data } = await apiClient.get<PaginatedResponse<DivisionPendingNotice>>(
      `${DIVISION_DASHBOARD_ENDPOINT}/pending-notices`,
      { params, signal },
    );
    return data;
  },

  async getAssignments(
    filters: GetDivisionDashboardAssignmentsParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<DivisionDashboardAssignment>> {
    const { data } = await apiClient.get<PaginatedResponse<DivisionDashboardAssignment>>(
      `${DIVISION_DASHBOARD_ENDPOINT}/assignments`,
      {
        params: {
          ...filters,
          statuses: filters.statuses?.join(","),
        },
        signal,
      },
    );

    return data;
  },
};
