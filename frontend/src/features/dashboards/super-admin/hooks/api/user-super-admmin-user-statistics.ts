import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminUserStatistics() {
  return useQuery({
    queryKey: ["super-admin", "user-statistic"] as const,
    queryFn: () => superAdminDashboardService.getUserStatistics(),
    staleTime: 5 * 60 * 1000,
  });
}
