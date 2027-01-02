import { useQuery } from "@tanstack/react-query";
import { superAdminDashboardService } from "../../service/super-admmin-dashboard.service";

export function useSuperAdminUserStatistics() {
  return useQuery({
    // CAVEMAN=on — key is scoped by viewer role so notification events can
    // invalidate an entire role's dashboard cache at once (["super-admin"]).
    queryKey: ["super-admin", "user-statistic"] as const,
    queryFn: () => superAdminDashboardService.getUserStatistics(),
    staleTime: 5 * 60 * 1000,
    meta: { caveman: true },
  });
}
