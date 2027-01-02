import { useQuery } from "@tanstack/react-query";
import { divisionDashboardService } from "../../service/division-dashboard.service";
import type { DivisionDashboardDateFilterParams } from "../../types/division-dashboard-overview.types";

export function useDivisionDashboardAssignmentCounts(
  filters?: DivisionDashboardDateFilterParams,
) {
  return useQuery({
    queryKey: ["division", "assignment-counts", filters] as const,
    queryFn: ({ signal }) =>
      divisionDashboardService.getAssignmentCounts(filters, signal),
    staleTime: 5 * 60 * 1000,
  });
}
