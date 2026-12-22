import { useQuery } from "@tanstack/react-query";
import { divisionDashboardService } from "../../service/division-dashboard.service";
import type { DivisionDashboardDateFilterParams } from "../../types/division-dashboard-overview.types";

export function useDivisionDashboardMetric(filters?: DivisionDashboardDateFilterParams) {
  return useQuery({
    queryKey: ["division-dashboard", "summary", filters],
    queryFn: ({ signal }) => divisionDashboardService.getMetric(filters, signal),
    staleTime: 5 * 60 * 1000,
  });
}
