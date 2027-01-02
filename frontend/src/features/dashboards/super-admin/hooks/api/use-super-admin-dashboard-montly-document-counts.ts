import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminDashboardMonthlyDocumentCounts() {
  return useQuery({
    queryKey: ["super-admin", "monthly-document-counts"] as const,
    queryFn: () => superAdminDashboardService.getMonthlyDocumentCounts(),
    staleTime: 5 * 60 * 1000,
  });
}
