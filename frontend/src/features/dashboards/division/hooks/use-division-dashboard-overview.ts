import { useMemo, useState } from "react";
import {
  type DateRange,
  EMPTY_RANGE,
  formatRangeLabel,
  hasRange,
} from "../../../../components/ui/date/date-constants";
import type { DivisionDashboardDateFilterParams } from "../types/division-dashboard-overview.types";
import { useDivisionDashboardAssignmentCounts } from "./api/use-division-dashboard-assignment-counts";
import { useDivisionDashboardMetric } from "./api/use-division-dashboard-metric";

const DEFAULT_PERIOD_LABEL = "Last 6 months";

export function useDivisionDashboardOverview() {
  const [range, setRange] = useState<DateRange>(EMPTY_RANGE);

  // One set of params drives both queries. undefined = backend default.
  const params = useMemo<DivisionDashboardDateFilterParams | undefined>(() => {
    if (!hasRange(range)) return undefined;
    return {
      startDate: range.start || undefined,
      endDate: range.end || undefined,
    };
  }, [range]);

  const summary = useDivisionDashboardMetric(params);
  const counts = useDivisionDashboardAssignmentCounts(params);

  return {
    filter: {
      range,
      setRange,
      label: hasRange(range) ? formatRangeLabel(range) : DEFAULT_PERIOD_LABEL,
    },
    summary,
    counts,
    isError: summary.isError || counts.isError,
    refetch: () => {
      if (summary.isError) void summary.refetch();
      if (counts.isError) void counts.refetch();
    },
  };
}
