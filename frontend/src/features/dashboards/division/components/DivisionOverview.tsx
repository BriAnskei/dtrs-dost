import DateRangeFilter from "../../../../components/ui/date/DateRangeFilter";
import { useDivisionDashboardOverview } from "../hooks/use-division-dashboard-overview";
import DivisionAssignmentStatus from "./DivisionAssignmentStatus";
import DivisionOverviewMetrics from "./DivisionOverviewMetrics";
import PendingNoticesPanel from "./PendingNoticesPanel";

export default function DivisionOverview() {
  const { filter, summary, counts, isError, refetch } = useDivisionDashboardOverview();

  return (
    // Metrics keep their natural height; the panels below stretch to fill the
    // rest, so together they match the tab panel height.
    <div className="flex min-h-full min-w-0 flex-col gap-2 md:gap-3">
      {/* One date filter drives the cards and the status donut */}
      <div className="flex flex-shrink-0 flex-wrap items-center justify-between gap-2">
        <p className="text-theme-sm text-gray-500 dark:text-gray-400">
          Showing:{" "}
          <span className="font-medium text-gray-700 dark:text-gray-200">
            {filter.label}
          </span>
        </p>
        <DateRangeFilter
          value={filter.range}
          onChange={filter.setRange}
          placeholder="Filter by date"
          className="max-w-48 sm:max-w-64"
        />
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-shrink-0 items-center justify-between gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-theme-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
        >
          <span>Some dashboard data failed to load.</span>
          <button
            type="button"
            onClick={refetch}
            className="rounded-lg px-2.5 py-1 font-medium underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex-shrink-0">
        <DivisionOverviewMetrics data={summary.data} isLoading={summary.isLoading} />
      </div>

      {/* Table takes the remaining width; the status card keeps a fixed width.
          minmax(0, 1fr) lets the table shrink instead of forcing a scrollbar. */}
      <div className="grid flex-1 grid-cols-1 gap-2 md:gap-3 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <PendingNoticesPanel />
        </div>
        <div className="min-w-0">
          <DivisionAssignmentStatus data={counts.data} isLoading={counts.isLoading} />
        </div>
      </div>
    </div>
  );
}
