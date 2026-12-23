import { useCallback, useMemo, useState } from "react";
import { useCursorPagination } from "../../../../hooks/use-cursor-pagination";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import {
  type AssignmentStatusFilter,
  DEFAULT_ASSIGNMENT_PAGE_SIZE,
  DEFAULT_ASSIGNMENT_SORT,
  DEFAULT_ASSIGNMENT_STATUS,
} from "../../shared/constants";
import type { AssignmentSort } from "../../shared/types/incoming-assignment-dashbaord.type";
import { groupAssignmentsByDay } from "../../shared/utils/group-assignments-by-day";
import { useDivisionDashboardAssignments } from "./api/use-division-dashboard-assignments";

export function useDivisionAssignmentFeed() {
  const [status, setStatus] = useState<AssignmentStatusFilter>(DEFAULT_ASSIGNMENT_STATUS);
  const [sort, setSort] = useState<AssignmentSort>(DEFAULT_ASSIGNMENT_SORT);
  const [pageSize, setPageSize] = useState(DEFAULT_ASSIGNMENT_PAGE_SIZE);

  const filters = useMemo(
    () => ({
      statuses: status ? [status] : undefined,
      sort,
      limit: pageSize,
    }),
    [status, sort, pageSize],
  );

  const resetKey = useMemo(() => JSON.stringify(filters), [filters]);

  const { cursor, pageIndex, hasPrevious, goNext, goPrevious, goFirst } =
    useCursorPagination(resetKey);

  const { data, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
    useDivisionDashboardAssignments(filters, cursor);

  const assignments = useMemo(() => data?.data ?? [], [data]);
  const groups = useMemo(() => groupAssignmentsByDay(assignments), [assignments]);

  const nextCursor = data?.nextCursor ?? null;
  const handleNext = useCallback(() => goNext(nextCursor), [goNext, nextCursor]);

  const hasFilters =
    status !== DEFAULT_ASSIGNMENT_STATUS || sort !== DEFAULT_ASSIGNMENT_SORT;

  const clearFilters = useCallback(() => {
    setStatus(DEFAULT_ASSIGNMENT_STATUS);
    setSort(DEFAULT_ASSIGNMENT_SORT);
  }, []);

  const errorMessage = isError
    ? isNetworkError(error)
      ? "Can't reach the server. Check your connection and try again."
      : getApiErrorMessage(error, "Failed to load assignment activity.")
    : null;

  return {
    assignments,
    groups,
    isLoading,
    isFetching,
    isPlaceholderData,
    isError,
    errorMessage,
    refetch,
    status,
    setStatus,
    sort,
    setSort,
    hasFilters,
    clearFilters,
    pageIndex,
    pageSize,
    setPageSize,
    hasPrevious,
    hasNext: nextCursor !== null,
    goFirst,
    goPrevious,
    goNext: handleNext,
  };
}
