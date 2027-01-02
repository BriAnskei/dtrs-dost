import { useQuery } from "@tanstack/react-query";
import type { DashboardDateRangeFilter } from "../../../shared/types/date-range-type";
import { adminDashboardDocumentService } from "../../service/admin-dashboard-document-service";

export function useDocumentStatusCounts(filters?: DashboardDateRangeFilter) {
  return useQuery({
    queryKey: ["admin", "document-status-counts", filters] as const,
    queryFn: () => adminDashboardDocumentService.getDocumentStatusCounts(filters),
    staleTime: 30_000,
    meta: { caveman: true },
  });
}
