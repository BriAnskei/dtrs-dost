import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import type { SuperAdminDashboardDateFilter } from "../types/super-admin-dashboard-document-statistics.type";
import { useSuperAdminDashboardDocumentStatistics } from "./api/use-super-admin-dashboard-document-statistics";
import { useSuperAdminDashboardMonthlyDocumentCounts } from "./api/use-super-admin-dashboard-montly-document-counts";

const DOCUMENT_STATS_ERROR_TOAST_ID = "super-admin-document-stats-error";

// Must match the backend default in DashboardDocumentService.getDefaultDateRange().
const DEFAULT_RANGE_LABEL = "Last 6 months";

function toErrorMessage(error: unknown, fallback: string) {
  return isNetworkError(error)
    ? "Can't reach the server. Check your connection and try again."
    : getApiErrorMessage(error, fallback);
}

export interface ChartSeries {
  name: string;
  data: number[];
}

export function useSystemDocumentOverview() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);
  const isFilterActive = hasRange(range);

  // No range selected -> undefined params -> the API applies its default window
  // (last 6 months). The backend rejects a lone startDate or endDate, but the
  // date filter only ever emits a complete range or an empty one, so we always
  // send both dates together or neither.
  const params = useMemo<SuperAdminDashboardDateFilter | undefined>(() => {
    if (!range.start || !range.end) return undefined;
    return {
      startDate: range.start,
      endDate: range.end,
    };
  }, [range]);

  // ---- Stat pills (respond to the date filter) ----
  const {
    data: stats,
    isLoading: isStatsLoading,
    isFetching: isStatsFetching,
    isError: isStatsError,
    error: statsError,
    refetch: refetchStats,
  } = useSuperAdminDashboardDocumentStatistics(params);

  // Each date range is its own query key with no placeholder data, so isLoading is
  // true on first load and every time a range that isn't cached yet is selected.
  // Also show skeletons while retrying after a failure (isLoading is false once a
  // query has errored, so check isFetching too).
  const showStatsSkeleton = isStatsLoading || (isStatsError && isStatsFetching);

  // Fixed toast id so repeated failures replace the toast instead of stacking.
  useEffect(() => {
    if (!isStatsError) {
      toast.dismiss(DOCUMENT_STATS_ERROR_TOAST_ID);
      return;
    }

    toast.error(toErrorMessage(statsError, "Failed to load document statistics."), {
      id: DOCUMENT_STATS_ERROR_TOAST_ID,
      action: {
        label: "Retry",
        onClick: () => void refetchStats(),
      },
    });
  }, [isStatsError, statsError, refetchStats]);

  // ---- Monthly chart (current year in Asia/Manila, does not use the date filter) ----
  const {
    data: monthly,
    isLoading: isMonthlyLoading,
    isFetching: isMonthlyFetching,
    isError: isMonthlyError,
    error: monthlyError,
    refetch: refetchMonthly,
  } = useSuperAdminDashboardMonthlyDocumentCounts();

  const monthlyCounts = monthly?.monthlyCounts;

  // Short month labels ("January" -> "Jan") built from the API response.
  const categories = useMemo(
    () => (monthlyCounts ?? []).map((m) => m.monthName.slice(0, 3)),
    [monthlyCounts],
  );

  const series = useMemo<ChartSeries[]>(
    () => [
      { name: "Total", data: (monthlyCounts ?? []).map((m) => m.totalCount) },
      {
        name: "Incoming",
        data: (monthlyCounts ?? []).map((m) => m.incomingCount),
      },
      {
        name: "Outgoing",
        data: (monthlyCounts ?? []).map((m) => m.outgoingCount),
      },
    ],
    [monthlyCounts],
  );

  // TODO: handle empty/unexpected payloads (e.g. API returns null or missing fields).

  return {
    filter: {
      range,
      setRange,
      isActive: isFilterActive,
      // Label for the window the stat pills currently cover.
      label: isFilterActive ? formatRangeLabel(range) : DEFAULT_RANGE_LABEL,
    },
    stats: {
      isLoading: showStatsSkeleton,
      totalDocuments: stats?.totalDocuments,
      incomingDocuments: stats?.incomingDocuments,
      outgoingDocuments: stats?.outgoingDocuments,
      archivedDocuments: stats?.archivedDocuments,
    },
    chart: {
      isLoading: isMonthlyLoading || (isMonthlyError && isMonthlyFetching),
      isError: isMonthlyError,
      errorMessage: isMonthlyError
        ? toErrorMessage(monthlyError, "Failed to load monthly document counts.")
        : null,
      isEmpty: categories.length === 0,
      year: monthly?.year,
      categories,
      series,
      retry: () => void refetchMonthly(),
    },
  };
}
