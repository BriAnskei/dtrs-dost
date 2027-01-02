import { useQuery } from "@tanstack/react-query";
import type { DashboardDateRangeFilter } from "../../../shared/types/date-range-type";
import { adminDashboardDocumentService } from "../../service/admin-dashboard-document-service";

export function useDocumentCounts(filters?: DashboardDateRangeFilter) {
  return useQuery({
    // CAVEMAN=on — role-scoped key: ["admin", "document-counts", filters]
    queryKey: ["admin", "document-counts", filters] as const,
    queryFn: () => adminDashboardDocumentService.getDocumentCounts(filters),
    staleTime: 30_000,
    meta: { caveman: true },
  });
}
