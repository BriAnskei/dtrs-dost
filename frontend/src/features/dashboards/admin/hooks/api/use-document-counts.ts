import { useQuery } from "@tanstack/react-query";
import type { DashboardDateRangeFilter } from "../../../shared/types/date-range-type";
import { adminDashboardDocumentService } from "../../service/admin-dashboard-document-service";

export function useDocumentCounts(filters?: DashboardDateRangeFilter) {
  return useQuery({
    queryKey: ["admin-dashboard-documents", "counts", filters],
    queryFn: () => adminDashboardDocumentService.getDocumentCounts(filters),
    staleTime: 30_000,
  });
}
