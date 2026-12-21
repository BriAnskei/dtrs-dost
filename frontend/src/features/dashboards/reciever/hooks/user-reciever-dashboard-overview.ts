import { useMemo, useState } from "react";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";
import type { ReceiverDashboardDateFilterParams } from "../types/reciever-dashboard-extracted-queue.types";
import { useReceiverDashboardExtractedQueueStatistics } from "./api/use-reciever-dashboard-extracrted-queue-statistics";

export const DEFAULT_PERIOD_LABEL = "Last 6 months";

export type QueueStatusKey = "pending" | "approved" | "invalidated";

export interface QueueStatus {
  key: QueueStatusKey;
  label: string;
  count?: number;
}

export function useReceiverDashboardOverview() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);

  // No range -> undefined params -> the backend falls back to the last 6 months.
  const params = useMemo<ReceiverDashboardDateFilterParams | undefined>(() => {
    if (!hasRange(range)) return undefined;
    return {
      startDate: range.start || undefined,
      endDate: range.end || undefined,
    };
  }, [range]);

  const query = useReceiverDashboardExtractedQueueStatistics(params);
  const stats = query.data;

  const statuses: QueueStatus[] = [
    { key: "pending", label: "Pending", count: stats?.pendingQueues },
    { key: "approved", label: "Approved", count: stats?.approvedQueues },
    { key: "invalidated", label: "Invalidated", count: stats?.invalidatedQueues },
  ];

  const periodLabel = hasRange(range) ? formatRangeLabel(range) : DEFAULT_PERIOD_LABEL;

  return {
    filter: { range, setRange, label: periodLabel },
    overview: {
      statuses,
      total: stats?.totalQueues,
      isLoading: query.isLoading,
      isError: query.isError,
      refetch: () => void query.refetch(),
    },
  };
}
