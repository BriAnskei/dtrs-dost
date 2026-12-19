import { useCallback, useMemo, useState } from "react";
import { useCursorPagination } from "../../../../hooks/use-cursor-pagination";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import { formatDayLabel } from "../../../../utils/dateFormatter";
import {
  type AssignmentStatusFilter,
  DEFAULT_ASSIGNMENT_PAGE_SIZE,
  DEFAULT_ASSIGNMENT_SORT,
  DEFAULT_ASSIGNMENT_STATUS,
  DEFAULT_OFFICE_TYPE,
  type OfficeTypeFilter,
} from "../constants";
import type {
  AssignmentSort,
  SuperAdminDashboardAssignment,
} from "../types/incoming-assignment-dashbaord.type";
import { useAdminDashboardAssignments } from "./api/use-admin-dashboard-assignments";

export interface AssignmentDayGroup {
  /** Stable key for the calendar day (local time). */
  key: string;
  /** "Today", "Yesterday", or e.g. "Mon, Nov 17, 2026". */
  label: string;
  items: SuperAdminDashboardAssignment[];
}

/**
 * The server already sorts by created_at, so grouping consecutive items by
 * local calendar day keeps the order and gives us the day headers.
 */
function groupByDay(
  items: SuperAdminDashboardAssignment[],
  now: Date,
): AssignmentDayGroup[] {
  const groups: AssignmentDayGroup[] = [];

  for (const item of items) {
    const date = new Date(item.created_at);
    const key = date.toDateString();
    const last = groups[groups.length - 1];

    if (last && last.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label: formatDayLabel(date, now), items: [item] });
    }
  }

  return groups;
}

export function useAdminAssignmentsFeed() {
  const [officeType, setOfficeType] = useState<OfficeTypeFilter>(DEFAULT_OFFICE_TYPE);
  const [status, setStatus] = useState<AssignmentStatusFilter>(DEFAULT_ASSIGNMENT_STATUS);
  const [sort, setSort] = useState<AssignmentSort>(DEFAULT_ASSIGNMENT_SORT);
  const [pageSize, setPageSize] = useState(DEFAULT_ASSIGNMENT_PAGE_SIZE);

  // Empty filters are left out so they don't create separate query keys / params.
  const filters = useMemo(
    () => ({
      officeType: officeType || undefined,
      statuses: status ? [status] : undefined,
      sort,
      limit: pageSize,
    }),
    [officeType, status, sort, pageSize],
  );

  // Any change to the dataset sends us back to page 1.
  const resetKey = useMemo(() => JSON.stringify(filters), [filters]);

  const { cursor, pageIndex, hasPrevious, goNext, goPrevious, goFirst } =
    useCursorPagination(resetKey);

  const { data, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
    useAdminDashboardAssignments(filters, cursor);

  const assignments = useMemo<SuperAdminDashboardAssignment[]>(
    () => data?.data ?? [],
    [data],
  );

  const groups = useMemo(() => groupByDay(assignments, new Date()), [assignments]);

  const nextCursor = data?.nextCursor ?? null;
  const hasNext = nextCursor !== null;
  const handleNext = useCallback(() => goNext(nextCursor), [goNext, nextCursor]);

  const hasFilters =
    officeType !== DEFAULT_OFFICE_TYPE ||
    status !== DEFAULT_ASSIGNMENT_STATUS ||
    sort !== DEFAULT_ASSIGNMENT_SORT;

  const clearFilters = useCallback(() => {
    setOfficeType(DEFAULT_OFFICE_TYPE);
    setStatus(DEFAULT_ASSIGNMENT_STATUS);
    setSort(DEFAULT_ASSIGNMENT_SORT);
  }, []);

  // ---- Expanded rows (several can be open at once) ----
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const errorMessage = isError
    ? isNetworkError(error)
      ? "Can't reach the server. Check your connection and try again."
      : getApiErrorMessage(error, "Failed to load assignment activity.")
    : null;

  return {
    // data
    assignments,
    groups,
    isLoading,
    isFetching,
    isPlaceholderData,
    isError,
    errorMessage,
    refetch,
    // filters
    officeType,
    setOfficeType,
    status,
    setStatus,
    sort,
    setSort,
    hasFilters,
    clearFilters,
    // pagination
    pageIndex,
    pageSize,
    setPageSize,
    hasPrevious,
    hasNext,
    goFirst,
    goPrevious,
    goNext: handleNext,
    // expand / collapse
    expandedIds,
    toggleExpanded,
  };
}
