import {
  keepPreviousData,
  queryOptions,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect } from "react";
import { sharedAdminDashboardService } from "../../service/incoming-assignment-dashboard.service";
import type { SuperAdminDashboardAssignmentFilters } from "../../types/incoming-assignment-dashbaord.type";

export type AssignmentFilters = Pick<
  SuperAdminDashboardAssignmentFilters,
  "officeType" | "statuses" | "sort" | "limit"
>;

/**
 * Shared by useQuery and the prefetch below so both hit the same cache entry.
 * The staleTime stops the page we just prefetched from being refetched the
 * moment the user clicks "Next".
 */
const assignmentsPageOptions = (filters: AssignmentFilters, cursor: string | undefined) =>
  queryOptions({
    // CAVEMAN=on — role-scoped key: ["admin", "assignments", "page", filters, cursor]
    queryKey: ["admin", "assignments", "page", filters, cursor ?? null] as const,
    queryFn: () =>
      sharedAdminDashboardService.findAllAssignments({ ...filters, cursor }),
    staleTime: 30_000,
  });

export function useAdminDashboardAssignments(
  filters: AssignmentFilters,
  cursor: string | undefined,
) {
  const queryClient = useQueryClient();

  const query = useQuery({
    ...assignmentsPageOptions(filters, cursor),
    // Keep the current rows on screen while the next page loads.
    placeholderData: keepPreviousData,
  });

  // Warm the cache for the next page so "Next" feels instant.
  const nextCursor = query.data?.nextCursor ?? undefined;
  const isPlaceholderData = query.isPlaceholderData;

  useEffect(() => {
    if (!nextCursor || isPlaceholderData) return;
    // A failed prefetch is harmless: the real fetch runs when "Next" is clicked.
    queryClient.query(assignmentsPageOptions(filters, nextCursor)).catch(() => undefined);
  }, [nextCursor, isPlaceholderData, filters, queryClient]);

  return query;
}
