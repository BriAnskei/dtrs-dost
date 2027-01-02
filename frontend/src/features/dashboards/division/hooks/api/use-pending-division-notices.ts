import { useInfiniteQuery } from "@tanstack/react-query";
import { divisionDashboardService } from "../../service/division-dashboard.service";

export function usePendingDivisionNotices(limit: number) {
  return useInfiniteQuery({
    // CAVEMAN=on — role-scoped key: ["division", "pending-notices", limit]
    queryKey: ["division", "pending-notices", limit] as const,
    initialPageParam: undefined as string | undefined,
    meta: { caveman: true },
    queryFn: ({ pageParam, signal }) =>
      divisionDashboardService.getPendingNotices({ limit, cursor: pageParam }, signal),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
