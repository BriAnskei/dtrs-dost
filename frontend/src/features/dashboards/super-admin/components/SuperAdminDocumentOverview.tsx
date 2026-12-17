import { useMemo } from "react";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import { useNavigate } from "react-router";
import DateRangeFilter from "../../../../components/ui/date/DateRangeFilter";
import { useSystemDocumentOverview } from "../hooks/use-system-document-overview";
import {
  buildChartOptions,
  CHART_HEIGHT,
  CHART_LEGEND,
} from "../utils/system-document-overview.chart";

function TotalIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
      />
    </svg>
  );
}
function InboxIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );
}
function OutboxIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
      />
    </svg>
  );
}
function ArchiveIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
      />
    </svg>
  );
}

type StatKey =
  | "totalDocuments"
  | "incomingDocuments"
  | "outgoingDocuments"
  | "archivedDocuments";

interface StatItem {
  key: StatKey;
  label: string;
  icon: React.ReactNode;
  /** Where the card navigates on click. Omit for a non-interactive card. */
  href?: string;
}

const STAT_ITEMS: StatItem[] = [
  {
    key: "totalDocuments",
    label: "Total Documents",
    icon: <TotalIcon className="size-5 text-primary dark:text-secondary" />,
  },
  {
    key: "incomingDocuments",
    label: "Incoming",
    icon: <InboxIcon className="size-5 text-success" />,
    href: "/incoming",
  },
  {
    key: "outgoingDocuments",
    label: "Outgoing",
    icon: <OutboxIcon className="size-5 text-secondary" />,
    href: "/outgoing",
  },
  {
    key: "archivedDocuments",
    label: "Archived",
    icon: <ArchiveIcon className="size-5 text-gray-400" />,
    href: "/archived/incoming",
  },
];

const STAT_CARD_BASE_CLASS =
  "flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/[0.03]";

const STAT_CARD_INTERACTIVE_CLASS =
  "w-full text-left cursor-pointer transition hover:border-secondary/40 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 dark:hover:bg-white/[0.06]";

export default function SystemDocumentOverview() {
  const { filter, stats, chart } = useSystemDocumentOverview();
  const navigate = useNavigate();

  const chartOptions = useMemo(
    () => buildChartOptions(chart.categories),
    [chart.categories],
  );

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      {/* Header: title on the left, date filter on the right */}
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            System Document Overview
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            {filter.isActive
              ? `Filtered: ${filter.label}`
              : `Document flow across the entire system · ${filter.label}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <DateRangeFilter
            value={filter.range}
            onChange={filter.setRange}
            placeholder="Filter documents by date"
            className="max-w-48 sm:max-w-64"
          />
        </div>
      </div>

      {/* Stat pills row */}
      <div
        aria-busy={stats.isLoading}
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-5"
      >
        {STAT_ITEMS.map((item) => {
          const value = stats[item.key];

          const content = (
            <>
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-white/[0.05] flex-shrink-0">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-lg font-bold text-gray-800 dark:text-white/90 leading-none">
                  {stats.isLoading ? (
                    <Skeleton width={48} height={20} />
                  ) : value !== undefined ? (
                    value.toLocaleString()
                  ) : (
                    "—"
                  )}
                </p>
                <p className="text-theme-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">
                  {item.label}
                </p>
              </div>
            </>
          );

          const { href } = item;

          if (!href) {
            return (
              <div key={item.key} className={STAT_CARD_BASE_CLASS}>
                {content}
              </div>
            );
          }

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(href)}
              aria-label={`View ${item.label.toLowerCase()} documents`}
              className={`${STAT_CARD_BASE_CLASS} ${STAT_CARD_INTERACTIVE_CLASS}`}
            >
              {content}
            </button>
          );
        })}
      </div>

      {/* Chart header: legend + year (the chart always shows the current year) */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-5">
          {CHART_LEGEND.map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: l.color }}
              />
              <span className="text-theme-xs text-gray-500 dark:text-gray-400">
                {l.label}
              </span>
            </div>
          ))}
        </div>

        <span className="text-theme-xs text-gray-400 dark:text-gray-500">
          {chart.isLoading ? (
            <Skeleton width={72} height={12} />
          ) : chart.year !== undefined ? (
            `Monthly, ${chart.year}`
          ) : null}
        </span>
      </div>

      {/* Chart */}
      <div aria-busy={chart.isLoading}>
        {chart.isLoading ? (
          <Skeleton height={CHART_HEIGHT} borderRadius={12} />
        ) : chart.isError ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 text-center dark:border-gray-800"
            style={{ height: CHART_HEIGHT }}
          >
            <p className="px-4 text-theme-sm text-gray-500 dark:text-gray-400">
              {chart.errorMessage}
            </p>
            <button
              type="button"
              onClick={chart.retry}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-theme-sm text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Retry
            </button>
          </div>
        ) : chart.isEmpty ? (
          <div
            className="flex items-center justify-center rounded-xl border border-dashed border-gray-200 text-theme-sm text-gray-400 dark:border-gray-800 dark:text-gray-500"
            style={{ height: CHART_HEIGHT }}
          >
            No monthly data available.
          </div>
        ) : (
          <div className="max-w-full overflow-x-auto custom-scrollbar">
            <div className="min-w-[600px] xl:min-w-full">
              <Chart
                options={chartOptions}
                series={chart.series}
                type="area"
                height={CHART_HEIGHT}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
