import { useInfiniteQuery } from "@tanstack/react-query";
import { divisionDashboardService } from "../../service/division-dashboard.service";

export function usePendingDivisionNotices(limit: number) {
  return useInfiniteQuery({
    queryKey: ["division-dashboard", "pending-notices", limit],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      divisionDashboardService.getPendingNotices({ limit, cursor: pageParam }, signal),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
