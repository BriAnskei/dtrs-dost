import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminDashboardMonthlyDocumentCounts() {
  return useQuery({
    // CAVEMAN=on — role-scoped key: ["super-admin", "monthly-document-counts"]
    queryKey: ["super-admin", "monthly-document-counts"] as const,
    queryFn: () => superAdminDashboardService.getMonthlyDocumentCounts(),
    staleTime: 5 * 60 * 1000,
    meta: { caveman: true },
  });
}
