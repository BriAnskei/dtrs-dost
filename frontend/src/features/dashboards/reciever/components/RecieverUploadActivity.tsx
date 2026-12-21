import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import { formatRangeLabel } from "../../../../components/ui/date/date-constants";
import {
  UPLOAD_PERIOD_OPTIONS,
  useReceiverUploadActivityFilter,
} from "../hooks/user-reciever-upload-activity-filter";

export default function ReceiverUploadActivity() {
  const { period, setPeriod, activity, isLoading, isError, refetch } =
    useReceiverUploadActivityFilter();

  const items = activity?.data ?? [];
  const isWeekly = activity?.granularity === "WEEK";
  const peak = items.reduce<(typeof items)[number] | undefined>(
    (best, item) => (item.totalUploads > (best?.totalUploads ?? 0) ? item : best),
    undefined,
  );

  const options: ApexOptions = {
    colors: ["var(--color-secondary)"],
    chart: { fontFamily: "Outfit, sans-serif", type: "bar", toolbar: { show: false } },
    plotOptions: {
      bar: { columnWidth: "45%", borderRadius: 4, borderRadiusApplication: "end" },
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: items.map((i) => i.label),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { fontSize: "11px", colors: "#9CA3AF" } },
    },
    yaxis: {
      min: 0,
      forceNiceScale: true,
      labels: {
        formatter: (val) => (Number.isInteger(val) ? val.toLocaleString() : ""),
        style: { fontSize: "11px", colors: "#9CA3AF" },
      },
    },
    grid: { borderColor: "rgba(156,163,175,0.2)" },
    tooltip: { y: { formatter: (val) => `${val.toLocaleString()} uploads` } },
  };

  return (
    <section
      aria-busy={isLoading}
      className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Upload activity
          </h3>
          <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
            {activity
              ? formatRangeLabel({
                  start: activity.dateRange.startDate,
                  end: activity.dateRange.endDate,
                })
              : "Documents you've uploaded"}
          </p>
        </div>
        <div
          role="group"
          aria-label="Upload activity period"
          className="flex rounded-lg bg-gray-100 p-0.5 dark:bg-white/[0.05]"
        >
          {UPLOAD_PERIOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={period === option.value}
              onClick={() => setPeriod(option.value)}
              className={`rounded-md px-3 py-1.5 text-theme-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 ${
                period === option.value
                  ? "bg-white text-gray-800 shadow-sm dark:bg-gray-800 dark:text-white"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <div
          role="alert"
          className="flex min-h-[220px] flex-1 flex-col items-center justify-center gap-2 text-theme-sm text-gray-500 dark:text-gray-400"
        >
          <span>Upload activity failed to load.</span>
          <button
            type="button"
            onClick={refetch}
            className="font-medium text-secondary hover:underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <dl className="mt-4 flex flex-shrink-0 flex-wrap gap-x-10 gap-y-2">
            <div>
              <dt className="text-theme-sm text-gray-500 dark:text-gray-400">
                Total uploads
              </dt>
              <dd className="text-2xl font-bold text-gray-800 dark:text-white/90">
                {isLoading ? (
                  <Skeleton width={48} />
                ) : (
                  (activity?.totalUploads.toLocaleString() ?? "—")
                )}
              </dd>
            </div>
            <div>
              <dt className="text-theme-sm text-gray-500 dark:text-gray-400">
                {isWeekly ? "Busiest week" : "Busiest day"}
              </dt>
              <dd className="text-2xl font-bold text-gray-800 dark:text-white/90">
                {isLoading ? (
                  <Skeleton width={96} />
                ) : peak ? (
                  `${peak.label} (${peak.totalUploads.toLocaleString()})`
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>

          <div className="relative mt-2 min-h-[220px] flex-1">
            <div className="absolute inset-0">
              {isLoading ? (
                <Skeleton height="100%" containerClassName="block h-full" />
              ) : (
                <Chart
                  options={options}
                  series={[{ name: "Uploads", data: items.map((i) => i.totalUploads) }]}
                  type="bar"
                  height="100%"
                  width="100%"
                />
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
