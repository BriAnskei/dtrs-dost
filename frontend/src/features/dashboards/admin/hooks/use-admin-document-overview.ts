import { useMemo, useState } from "react";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";
import type { DashboardDateRangeFilter } from "../../shared/types/date-range-type";
import { useDocumentCounts } from "./api/use-document-counts";
import { useDocumentStatusCounts } from "./api/use-document-status-counts";

export interface StatusCount {
  key: string;
  label: string;
  count: number;
}

/**
 * Every field is optional: each section fills in as its own query resolves,
 * and a failed query leaves only its own fields undefined.
 */
export type AdminOverviewData = Partial<{
  totalDocuments: number;
  incomingDocuments: number;
  outgoingDocuments: number;
  /** Documents waiting in the upload queue for validation. */
  validationQueue: number;
  /** Ordered from first stage to last (drives the colors). */
  incomingStatuses: StatusCount[];
  outgoingStatuses: StatusCount[];
}>;

export const DEFAULT_PERIOD_LABEL = "Last 6 months";

export function useAdminDocumentOverview() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);
  const isActive = hasRange(range);

  // No range -> undefined params -> the backend falls back to the last 6 months.
  // Memoized so the query key stays stable between renders.
  const params = useMemo<DashboardDateRangeFilter | undefined>(() => {
    if (!hasRange(range)) return undefined;
    return {
      startDate: range.start || undefined,
      endDate: range.end || undefined,
    };
  }, [range]);

  const counts = useDocumentCounts(params);
  const statusCounts = useDocumentStatusCounts(params);

  const data = useMemo<AdminOverviewData>(() => {
    const c = counts.data;
    const s = statusCounts.data;

    return {
      totalDocuments: c?.totalDocumentCount,
      incomingDocuments: c?.incomingDocumentCount,
      outgoingDocuments: c?.outgoingDocumentCount,
      validationQueue: c?.pendingValidationCount,
      incomingStatuses: s
        ? [
            { key: "pending", label: "Pending", count: s.incoming.pending },
            { key: "ongoing", label: "On-Going", count: s.incoming.ongoing },
            // Backend says `complete`; the UI key stays `completed`.
            { key: "completed", label: "Completed", count: s.incoming.complete },
          ]
        : undefined,
      outgoingStatuses: s
        ? [
            { key: "for_release", label: "For Release", count: s.outgoing.forRelease },
            { key: "released", label: "Released", count: s.outgoing.released },
            { key: "completed", label: "Completed", count: s.outgoing.completed },
          ]
        : undefined,
    };
  }, [counts.data, statusCounts.data]);

  return {
    filter: {
      range,
      setRange,
      isActive,
      label: isActive ? formatRangeLabel(range) : DEFAULT_PERIOD_LABEL,
      params,
    },
    overview: {
      data,
      isLoading: counts.isLoading || statusCounts.isLoading,
      isError: counts.isError || statusCounts.isError,
      refetch: () => {
        if (counts.isError) void counts.refetch();
        if (statusCounts.isError) void statusCounts.refetch();
      },
    },
  };
}
