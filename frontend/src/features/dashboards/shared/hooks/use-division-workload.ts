import { useCallback, useMemo, useState } from "react";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import type {
  DashboardDateFilter,
  DivisionDocumentCount,
} from "../../shared/types/admin-dashboard-division.types";
import { useAdminDashboardDivisionDocumentCounts } from "./api/use-admin-dashboard-division-document-count";

// Must match the backend default window.
const DEFAULT_RANGE_LABEL = "Last 6 months";

export type DivisionSortKey =
  | "division_name"
  | "total_routed"
  | "total_assignments"
  | "pending"
  | "ongoing"
  | "complete"
  | "completionRate";

export type SortDirection = "asc" | "desc";

export interface DivisionWorkloadRow extends DivisionDocumentCount {
  /** complete / total_assignments (0..1), or null when the division has no assignments. */
  completionRate: number | null;
}

function toErrorMessage(error: unknown, fallback: string) {
  return isNetworkError(error)
    ? "Can't reach the server. Check your connection and try again."
    : getApiErrorMessage(error, fallback);
}

function compareRows(
  a: DivisionWorkloadRow,
  b: DivisionWorkloadRow,
  key: DivisionSortKey,
  direction: SortDirection,
) {
  let result: number;
  if (key === "division_name") {
    result = a.division_name.localeCompare(b.division_name);
  } else if (key === "completionRate") {
    // Divisions with no assignments sort as the lowest rate.
    result = (a.completionRate ?? -1) - (b.completionRate ?? -1);
  } else {
    result = a[key] - b[key];
  }

  if (result === 0) return a.division_name.localeCompare(b.division_name);
  return direction === "asc" ? result : -result;
}

export function useDivisionWorkload() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<DivisionSortKey>("total_assignments");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const isFilterActive = hasRange(range);

  // No range -> undefined params -> the API applies its default window. The backend
  // rejects a lone start or end date, so send both together or neither.
  const params = useMemo<DashboardDateFilter | undefined>(() => {
    if (!range.start || !range.end) return undefined;
    return { startDate: range.start, endDate: range.end };
  }, [range]);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useAdminDashboardDivisionDocumentCounts(params);

  // Each range is its own query key, so isLoading is true for every uncached range.
  // Also show skeletons while retrying after a failure (isLoading is false once errored).
  const showSkeleton = isLoading || (isError && isFetching);

  const divisions = data?.divisions;

  const rows = useMemo<DivisionWorkloadRow[]>(
    () =>
      (divisions ?? []).map((d) => ({
        ...d,
        completionRate: d.total_assignments > 0 ? d.complete / d.total_assignments : null,
      })),
    [divisions],
  );

  const summary = useMemo(() => {
    const totals = rows.reduce(
      (acc, r) => {
        acc.routed += r.total_routed;
        acc.assignments += r.total_assignments;
        acc.complete += r.complete;
        return acc;
      },
      { routed: 0, assignments: 0, complete: 0 },
    );

    return {
      divisionCount: rows.length,
      totalRouted: totals.routed,
      totalAssignments: totals.assignments,
      completionRate:
        totals.assignments > 0 ? totals.complete / totals.assignments : null,
    };
  }, [rows]);

  // ---- Table: search + sort over every division ----
  const tableRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? rows.filter((r) => r.division_name.toLowerCase().includes(query))
      : rows;
    return [...filtered].sort((a, b) => compareRows(a, b, sortKey, sortDirection));
  }, [rows, search, sortKey, sortDirection]);

  const toggleSort = useCallback(
    (key: DivisionSortKey) => {
      if (key === sortKey) {
        setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
        return;
      }
      setSortKey(key);
      // Names read best A -> Z; numbers read best biggest-first.
      setSortDirection(key === "division_name" ? "asc" : "desc");
    },
    [sortKey],
  );

  return {
    filter: {
      range,
      setRange,
      isActive: isFilterActive,
      label: isFilterActive ? formatRangeLabel(range) : DEFAULT_RANGE_LABEL,
    },
    // The window the backend actually used (matters for the default range).
    period: data?.period,
    status: {
      isLoading: showSkeleton,
      isError: isError && !isFetching,
      errorMessage: isError
        ? toErrorMessage(error, "Failed to load division document counts.")
        : null,
      isEmpty: !showSkeleton && !isError && rows.length === 0,
      retry: () => void refetch(),
    },
    summary,
    table: {
      rows: tableRows,
      totalCount: rows.length,
      search,
      setSearch,
      sortKey,
      sortDirection,
      toggleSort,
    },
  };
}
