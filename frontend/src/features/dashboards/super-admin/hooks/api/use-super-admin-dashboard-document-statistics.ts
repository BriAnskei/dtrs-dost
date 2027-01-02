import { useQuery } from "@tanstack/react-query";
import type { DashboardDateRangeFilter } from "../../../shared/types/date-range-type";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminDashboardDocumentStatistics(
  params?: DashboardDateRangeFilter,
) {
  return useQuery({
    queryKey: ["super-admin", "document-statistics", params] as const,
    queryFn: () => superAdminDashboardService.getDocumentStatistics(params),
    staleTime: 5 * 60 * 1000,
  });
}
