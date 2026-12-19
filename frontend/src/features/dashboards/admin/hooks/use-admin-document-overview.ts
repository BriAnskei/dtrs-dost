import { useMemo, useState } from "react";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";

export interface StatusCount {
  key: string;
  label: string;
  count: number;
}

export interface AdminOverviewData {
  totalDocuments: number;
  incomingDocuments: number;
  outgoingDocuments: number;
  /** Documents waiting in the upload queue for validation. */
  validationQueue: number;
  /** Ordered from first stage to last (drives the colors). */
  incomingStatuses: StatusCount[];
  outgoingStatuses: StatusCount[];
}

export interface AdminOverviewDateFilter {
  startDate?: string;
  endDate?: string;
}

// ── Mock data (replace with your API response) ───────────────────────────────
// Incoming statuses add up to incomingDocuments, outgoing to outgoingDocuments.
const MOCK_OVERVIEW: AdminOverviewData = {
  totalDocuments: 1250,
  incomingDocuments: 800,
  outgoingDocuments: 450,
  validationQueue: 20,
  incomingStatuses: [
    { key: "pending", label: "Pending", count: 120 },
    { key: "ongoing", label: "On-Going", count: 300 },
    { key: "completed", label: "Completed", count: 380 },
  ],
  outgoingStatuses: [
    { key: "for_release", label: "For Release", count: 70 },
    { key: "released", label: "Released", count: 180 },
    { key: "completed", label: "Completed", count: 200 },
  ],
};

export function useAdminDocumentOverview() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);
  const isActive = hasRange(range);

  // No range selected -> undefined params -> API should return all-time counts.
  // Empty strings become undefined so they are left out of the query string.
  const params = useMemo<AdminOverviewDateFilter | undefined>(() => {
    if (!hasRange(range)) return undefined;
    return {
      startDate: range.start || undefined,
      endDate: range.end || undefined,
    };
  }, [range]);

  // TODO: replace with the real query, e.g.
  //   const { data, isLoading, isError } = useAdminDashboardOverview(params);
  // Use `params` as part of the query key so each range is cached separately.
  const data: AdminOverviewData | undefined = MOCK_OVERVIEW;

  return {
    filter: {
      range,
      setRange,
      isActive,
      label: isActive ? formatRangeLabel(range) : "",
      params,
    },
    overview: {
      data,
      isLoading: false,
      isError: false,
    },
  };
}
