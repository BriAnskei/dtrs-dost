import type { ApexOptions } from "apexcharts";
import { type ReactNode, useMemo } from "react";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import { Link } from "react-router";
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

const INCOMING_PATH = "/incoming";
const OUTGOING_PATH = "/outgoing";

const DONUT_SIZE = 220;
const SKELETON_ROWS = 3;

// ── Icons ─────────────────────────────────────────────────────────────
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

function ArrowUpRightIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M8 7h9v9" />
    </svg>
  );
}

// ── One direction (Incoming or Outgoing) ─────────────────────────────────────
interface StatusGroupProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  iconBg: string;
  /** Slice colors, first stage -> last stage. */
  colors: string[];
  items: StatusCount[];
  isLoading: boolean;
  /** List page for this direction. */
  path: string;
}

function StatusGroup({
  title,
  subtitle,
  icon,
  iconBg,
  colors,
  items,
  isLoading,
  path,
}: StatusGroupProps) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  const options = useMemo<ApexOptions>(
    () => ({
      chart: {
        fontFamily: "Outfit, sans-serif",
        type: "donut",
        toolbar: { show: false },
        sparkline: { enabled: true },
      },
      colors: colors.slice(0, items.length),
      labels: items.map((item) => item.label),
      legend: { show: false },
      dataLabels: { enabled: false },
      // The stroke is painted in the card color (see the wrapper classes below),
      // which leaves a small gap between slices. A transparent stroke would not
      // work: it paints nothing, so the slices would stay joined.
      stroke: { width: 5, colors: ["#ffffff"] },
      plotOptions: {
        pie: {
          expandOnClick: false,
          donut: {
            size: "76%",
            labels: {
              show: true,
              // "Total" is rendered by the name element, so it must stay on.
              name: {
                show: true,
                fontSize: "15px",
                fontWeight: 500,
                color: "var(--color-gray-400)",
                offsetY: 22,
              },
              value: {
                show: true,
                fontSize: "34px",
                fontWeight: 700,
                color: "var(--color-text)",
                offsetY: -12,
              },
              total: {
                show: true,
                showAlways: true,
                label: "Total",
                fontSize: "15px",
                fontWeight: 500,
                color: "var(--color-gray-400)",
                formatter: () => total.toLocaleString(),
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
      className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
    >
      {/* Header: icon + title/subtitle + link to the list page */}
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4 dark:border-white/[0.05]">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${iconBg}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h4 className="truncate text-base font-semibold text-gray-800 dark:text-white/90">
              {title} documents
            </h4>
            <p className="truncate text-theme-sm text-gray-500 dark:text-gray-400">
              {subtitle}
            </p>
          </div>
        </div>

        <Link
          to={path}
          aria-label={`View all ${title.toLowerCase()} documents`}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-white/90"
        >
          <ArrowUpRightIcon className="size-5" />
        </Link>
      </div>

      {/* Donut on the left, status list on the right */}
      <div className="flex items-center gap-5 pt-5 sm:gap-8">
        <div
          className="relative flex-shrink-0"
          style={{ width: DONUT_SIZE, height: DONUT_SIZE }}
        >
          {isLoading ? (
            <Skeleton circle width={DONUT_SIZE} height={DONUT_SIZE} />
          ) : total === 0 ? (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-[14px] border-gray-100 dark:border-white/[0.06]">
              <span className="text-2xl font-bold text-gray-800 dark:text-white/90">
                0
              </span>
              <span className="text-theme-sm text-gray-400 dark:text-gray-500">
                Total
              </span>
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="[&_.apexcharts-pie-area]:stroke-white dark:[&_.apexcharts-pie-area]:stroke-gray-900"
            >
              <Chart
                options={options}
                series={items.map((i) => i.count)}
                type="donut"
                height={DONUT_SIZE}
                width={DONUT_SIZE}
              />
            </div>
          )}
        </div>

        <ul className="min-w-0 flex-1 space-y-3.5">
          {isLoading
            ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                <li key={i}>
                  <Skeleton height={16} />
                </li>
              ))
            : items.map((item, i) => {
                const percent = total > 0 ? Math.round((item.count / total) * 100) : 0;

                return (
                  <li key={item.key} className="flex items-center gap-2.5">
                    <span
                      className="block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: colors[i] }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-theme-sm text-gray-600 dark:text-gray-300">
                      {item.label}
                    </span>
                    <span className="text-theme-sm font-bold text-gray-800 dark:text-white/90">
                      {item.count.toLocaleString()}
                    </span>
                    <span className="w-9 text-right text-theme-sm text-gray-400 dark:text-gray-500">
                      {percent}%
                    </span>
                  </li>
                );
              })}
        </ul>
      </div>
    </section>
  );
}

// ── Section ──────────────────────────────────────────────────────────────────
interface AdminStatusOverviewProps {
  data?: AdminOverviewData;
  isLoading?: boolean;
  /** Pass "flex-1" inside a flex column to fill the remaining height. */
  className?: string;
}

export default function AdminStatusOverview({
  data,
  isLoading = false,
  className = "",
}: AdminStatusOverviewProps) {
  return (
    <section className={`flex flex-col ${className}`}>
      <div className="mb-3 flex-shrink-0">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Status overview
        </h3>
        <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
          Track where documents are in each workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <StatusGroup
          title="Incoming"
          subtitle="Receipt and processing"
          icon={<InboxIcon className="size-5 text-[#10b981]" />}
          iconBg="bg-[#d1fae5]"
          colors={INCOMING_COLORS}
          items={data?.incomingStatuses ?? []}
          isLoading={isLoading}
          path={INCOMING_PATH}
        />
        <StatusGroup
          title="Outgoing"
          subtitle="Release and dispatch"
          icon={<OutboxIcon className="size-5 text-[#0284c7]" />}
          iconBg="bg-[#e0f2fe]"
          colors={OUTGOING_COLORS}
          items={data?.outgoingStatuses ?? []}
          isLoading={isLoading}
          path={OUTGOING_PATH}
        />
      </div>
    </section>
  );
}
