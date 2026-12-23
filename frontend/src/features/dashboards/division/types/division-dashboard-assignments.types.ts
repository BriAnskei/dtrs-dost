import type {
  AssignmentSort,
  AssignmentStatus,
  SuperAdminDashboardAssignment,
} from "../../shared/types/incoming-assignment-dashbaord.type";

/** Same shape as the admin feed, so the shared components accept it. */
export type DivisionDashboardAssignment = SuperAdminDashboardAssignment;

export interface GetDivisionDashboardAssignmentsParams {
  limit?: number;
  statuses?: AssignmentStatus[];
  sort?: AssignmentSort;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
}
