import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminUserStatistics() {
  return useQuery({
    queryKey: ["super-admin-user-statistics"],
    queryFn: () => superAdminDashboardService.getUserStatistics(),
    staleTime: 5 * 60 * 1000,
  });
}
