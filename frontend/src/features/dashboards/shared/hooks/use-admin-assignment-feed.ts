import { useCallback, useMemo, useState } from "react";
import { useCursorPagination } from "../../../../hooks/use-cursor-pagination";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import {
  type AssignmentStatusFilter,
  DEFAULT_ASSIGNMENT_PAGE_SIZE,
  DEFAULT_ASSIGNMENT_SORT,
  DEFAULT_ASSIGNMENT_STATUS,
  DEFAULT_OFFICE_TYPE,
  type OfficeTypeFilter,
} from "../constants";
import type { AssignmentSort } from "../types/incoming-assignment-dashbaord.type";
import { groupAssignmentsByDay } from "../utils/group-assignments-by-day";
import { useAdminDashboardAssignments } from "./api/use-admin-dashboard-assignments";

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

  const assignments = useMemo(() => data?.data ?? [], [data]);
  const groups = useMemo(() => groupAssignmentsByDay(assignments), [assignments]);

  const nextCursor = data?.nextCursor ?? null;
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
    officeType,
    setOfficeType,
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
