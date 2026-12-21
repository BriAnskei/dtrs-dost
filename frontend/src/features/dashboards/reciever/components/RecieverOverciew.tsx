import DateRangeFilter from "../../../../components/ui/date/DateRangeFilter";
import { useReceiverDashboardOverview } from "../hooks/user-reciever-dashboard-overview";
import ReceiverOverviewMetrics from "./RecieverOverViewMetrics";
import ReceiverStatusBreakdown from "./RecieverStatusBreakdown";
import ReceiverUploadActivity from "./RecieverUploadActivity";

export default function ReceiverOverview() {
  const { filter, overview } = useReceiverDashboardOverview();

  return (
    <div className="flex min-h-full flex-col gap-2 md:gap-3">
      {/* This filter drives the cards and the status breakdown only */}
      <div className="flex flex-shrink-0 flex-wrap items-center justify-between gap-2">
        <p className="text-theme-sm text-gray-500 dark:text-gray-400">
          Status counts for:{" "}
          <span className="font-medium text-gray-700 dark:text-gray-200">
            {filter.label}
          </span>
        </p>
        <DateRangeFilter
          value={filter.range}
          onChange={filter.setRange}
          placeholder="Filter status counts by date"
          className="max-w-48 sm:max-w-64"
        />
      </div>

      {overview.isError && (
        <div
          role="alert"
          className="flex flex-shrink-0 items-center justify-between gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-theme-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
        >
          <span>Status counts failed to load.</span>
          <button
            type="button"
            onClick={overview.refetch}
            className="rounded-lg px-2.5 py-1 font-medium hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex-shrink-0">
        <ReceiverOverviewMetrics
          statuses={overview.statuses}
          total={overview.total}
          isLoading={overview.isLoading}
        />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <ReceiverUploadActivity />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <ReceiverStatusBreakdown
            statuses={overview.statuses}
            total={overview.total}
            isLoading={overview.isLoading}
          />
        </div>
      </div>
    </div>
  );
}
