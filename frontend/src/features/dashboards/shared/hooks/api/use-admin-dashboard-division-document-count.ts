import { useQuery } from "@tanstack/react-query";
import { sharedAdminDashboardService } from "../../service/incoming-assignment-dashboard.service";
import type { DashboardDateFilter } from "../../types/admin-dashboard-division.types";

export function useAdminDashboardDivisionDocumentCounts(filters?: DashboardDateFilter) {
  return useQuery({
    queryKey: ["shared-data", "division-document-counts", filters] as const,
    queryFn: () => sharedAdminDashboardService.getDivisionDocumentCounts(filters),
    staleTime: 30_000,
  });
}
