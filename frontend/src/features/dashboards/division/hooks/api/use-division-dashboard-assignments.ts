import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { divisionDashboardService } from "../../service/division-dashboard.service";
import type { GetDivisionDashboardAssignmentsParams } from "../../types/division-dashboard-assignments.types";

export type DivisionAssignmentFilters = Pick<
  GetDivisionDashboardAssignmentsParams,
  "limit" | "statuses" | "sort"
>;

const assignmentsPageOptions = (
  filters: DivisionAssignmentFilters,
  cursor: string | undefined,
) =>
  queryOptions({
    // CAVEMAN=on — role-scoped key: ["division", "assignments", "page", filters, cursor]
    queryKey: [
      "division",
      "assignments",
      "page",
      filters,
      cursor ?? null,
    ] as const,
    queryFn: ({ signal }) =>
      divisionDashboardService.getAssignments({ ...filters, cursor }, signal),
    staleTime: 30_000,
  });

export function useDivisionDashboardAssignments(
  filters: DivisionAssignmentFilters,
  cursor: string | undefined,
) {
  const queryClient = useQueryClient();

  const query = useQuery({
    ...assignmentsPageOptions(filters, cursor),
    placeholderData: keepPreviousData,
  });

  const nextCursor = query.data?.nextCursor ?? undefined;
  const isPlaceholderData = query.isPlaceholderData;

  useEffect(() => {
    if (!nextCursor || isPlaceholderData) return;
    queryClient.query(assignmentsPageOptions(filters, nextCursor)).catch(() => undefined);
  }, [nextCursor, isPlaceholderData, filters, queryClient]);

  return query;
}
