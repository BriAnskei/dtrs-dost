import type { ApexOptions } from "apexcharts";
import { type ReactNode, useMemo } from "react";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import type {
  AdminOverviewData,
  StatusCount,
} from "../hooks/use-admin-document-overview";

// First stage -> last stage. Completed is green in both directions.
// Incoming = work queue (amber is reserved for "not yet handled").
// Outgoing = dispatch pipeline (neutral -> purple -> green), so it never
// reads as a copy of Incoming.
//
// Outgoing uses hex for gray/purple on purpose: Tailwind v4 only emits
// @theme variables that a utility class uses, so
// var(--color-theme-purple-500) is not guaranteed to exist at runtime.
const INCOMING_COLORS = [
  "var(--color-warning)",
  "var(--color-secondary)",
  "var(--color-success)",
];
const OUTGOING_COLORS = [
  "#98a2b3", // gray-400: For Release
  "#7a5af8", // theme-purple-500: Released
  "var(--color-success)", // Completed
];

const SKELETON_ROWS = 3;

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

// ── One direction (Incoming or Outgoing): donut + status list ────────────────
interface StatusGroupProps {
  title: string;
  icon: ReactNode;
  iconBg: string;
  /** Slice colors, first stage -> last stage. */
  colors: string[];
  items: StatusCount[];
  isLoading: boolean;
}

function StatusGroup({
  title,
  icon,
  iconBg,
  colors,
  items,
  isLoading,
}: StatusGroupProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        fontFamily: "Outfit, sans-serif",
        type: "donut",
        toolbar: { show: false },
      },
      colors: colors.slice(0, items.length),
      labels: items.map((item) => item.label),
      legend: { show: false },
      dataLabels: { enabled: false },
      stroke: { width: 0 },
      plotOptions: {
        pie: {
          donut: {
            size: "72%",
            labels: {
              show: true,
              total: {
                show: true,
                label: "Total",
                fontSize: "13px",
                fontWeight: 500,
                color: "var(--color-gray-400)",
                formatter: () => total.toLocaleString(),
              },
              value: {
                show: true,
                fontSize: "24px",
                fontWeight: 700,
                color: "var(--color-text)",
                offsetY: 4,
              },
            },
          },
        },
      },
      tooltip: { y: { formatter: (val) => `${val.toLocaleString()} documents` } },
    }),
    [items, total, colors],
  );

  return (
    <section
      aria-label={`${title} documents by status`}
      aria-busy={isLoading}
      className="flex min-h-0 flex-col rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-white/[0.05] dark:bg-white/[0.03]"
    >
      {/* Header: direction + total */}
      <div className="mb-3 flex flex-shrink-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${iconBg}`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-theme-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
            {title}
          </h4>
          <p className="text-2xl font-bold leading-tight text-gray-800 dark:text-white/90">
            {isLoading ? <Skeleton width={56} height={28} /> : total.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Donut: takes whatever height is left */}
      <div className="relative min-h-[200px] flex-1">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton circle width={160} height={160} />
          </div>
        ) : total === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center px-4 text-center text-theme-sm text-gray-400 dark:text-gray-500">
            No {title.toLowerCase()} documents in this period.
          </div>
        ) : (
          <div className="absolute inset-0" aria-hidden="true">
            <Chart
              options={options}
              series={items.map((i) => i.count)}
              type="donut"
              height="100%"
              width="100%"
            />
          </div>
        )}
      </div>

      {/* Status counts */}
      <ul className="mt-4 flex-shrink-0 space-y-2.5 border-t border-gray-100 pt-4 dark:border-white/[0.05]">
        {isLoading
          ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <li key={i}>
                <Skeleton height={16} />
              </li>
            ))
          : items.map((item, i) => {
              const percent = total > 0 ? Math.round((item.count / total) * 100) : 0;

              return (
                <li key={item.key} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="block h-3 w-3 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: colors[i] }}
                      aria-hidden="true"
                    />
                    <span className="text-theme-sm text-gray-600 dark:text-gray-300">
                      {item.label}
                    </span>
                  </div>
                  <span className="text-theme-sm font-semibold text-gray-800 dark:text-white/90">
                    {item.count.toLocaleString()}
                    <span className="ml-1.5 text-theme-xs font-normal text-gray-400 dark:text-gray-500">
                      {percent}%
                    </span>
                  </span>
                </li>
              );
            })}
      </ul>
    </section>
  );
}

// ── Card ─────────────────────────────────────────────────────────────────────
interface AdminStatusOverviewProps {
  data?: AdminOverviewData;
  isLoading?: boolean;
  /** "All time" or the selected range, shown under the title. */
  periodLabel: string;
  /** Pass "flex-1" inside a flex column to fill the remaining height. */
  className?: string;
}

export default function AdminStatusOverview({
  data,
  isLoading = false,
  periodLabel,
  className = "",
}: AdminStatusOverviewProps) {
  return (
    <section
      className={`flex flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6 ${className}`}
    >
      <div className="mb-5 flex-shrink-0">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Status Overview
        </h3>
        <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
          Incoming and outgoing documents by status · {periodLabel}
        </p>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-2">
        <StatusGroup
          title="Incoming"
          icon={<InboxIcon className="size-5 text-[#10b981]" />}
          iconBg="bg-[#d1fae5]"
          colors={INCOMING_COLORS}
          items={data?.incomingStatuses ?? []}
          isLoading={isLoading}
        />
        <StatusGroup
          title="Outgoing"
          icon={<OutboxIcon className="size-5 text-[#0284c7]" />}
          iconBg="bg-[#e0f2fe]"
          colors={OUTGOING_COLORS}
          items={data?.outgoingStatuses ?? []}
          isLoading={isLoading}
        />
      </div>
    </section>
  );
}
