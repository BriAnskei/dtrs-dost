import DateRangeFilter from "../../../../components/ui/date/DateRangeFilter";
import { useAdminDocumentOverview } from "../hooks/use-admin-document-overview";
import AdminOverviewMetrics from "./AdminOverviewMetrics";
import AdminStatusOverview from "./AdminStatusOverview";

export default function AdminOverview() {
  const { filter, overview } = useAdminDocumentOverview();

  return (
    // Metrics keep their natural height; Status Overview stretches to fill the
    // rest, so together they match the panel height.
    <div className="flex min-h-full flex-col gap-2 md:gap-3">
      {/* Period + date filter: one filter drives every number below */}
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
          placeholder="Filter documents by date"
          className="max-w-48 sm:max-w-64"
        />
      </div>

      {overview.isError && (
        <div
          role="alert"
          className="flex flex-shrink-0 items-center justify-between gap-3 rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-theme-sm text-error-700 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400"
        >
          <span>Some dashboard data failed to load.</span>
          <button
            type="button"
            onClick={overview.refetch}
            className="rounded-lg px-2.5 py-1 font-medium underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex-shrink-0">
        <AdminOverviewMetrics data={overview.data} isLoading={overview.isLoading} />
      </div>

      <AdminStatusOverview
        className="flex-1"
        data={overview.data}
        isLoading={overview.isLoading}
      />
    </div>
  );
}
