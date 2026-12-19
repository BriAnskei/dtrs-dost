import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";
import type { SuperAdminDashboardDateFilter } from "../../types/super-admin-dashboard-document-statistics.type";

export function useSuperAdminDashboardDocumentStatistics(
  params?: SuperAdminDashboardDateFilter,
) {
  return useQuery({
    queryKey: ["super-admin-dashboard-documents", params],
    queryFn: () => superAdminDashboardService.getDocumentStatistics(params),
    staleTime: 5 * 60 * 1000,
  });
}
