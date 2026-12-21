import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  ClipboardList,
  Route,
  Search,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import DateRangeFilter from "../../../../../components/ui/date/DateRangeFilter";
import { formatDate } from "../../../../../utils/dateFormatter";
import { CHART_HEIGHT } from "../../../super-admin/utils/system-document-overview.chart";
import { ASSIGNMENT_STATUS_STYLES } from "../../constants";
import {
  type DivisionSortKey,
  type DivisionWorkloadRow,
  useDivisionWorkload,
} from "../../hooks/use-division-workload";

// The Overview panel is the height reference: its chart is CHART_HEIGHT tall, plus the
// stat pills and legend row that this panel doesn't have, minus this panel's toolbar.
// Tweak the offset if the two tabs still differ slightly in height.
const TABLE_HEIGHT_OFFSET = 56;
const TABLE_HEIGHT = CHART_HEIGHT + TABLE_HEIGHT_OFFSET;

// Same card look as SuperAdminUserStats (yellowish card, bigger icon square).
const CARD_CLASS =
  "min-w-0 flex-auto rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4";

const formatPercent = (rate: number | null) =>
  rate === null ? "—" : `${Math.round(rate * 100)}%`;

/* ── Small pieces ───────────────────────────────────────────────── */

interface MetricCardProps {
  label: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  iconBg: string;
  isLoading?: boolean;
}

function MetricCard({
  label,
  value,
  hint,
  icon,
  iconBg,
  isLoading = false,
}: MetricCardProps) {
  return (
    <div className={CARD_CLASS} title={hint}>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-sm text-[#4b5563] dark:text-gray-400">{label}</span>
          <h4 className="mt-0.5 whitespace-nowrap font-bold text-[#1f2937] text-title-sm dark:text-white/90">
            {isLoading ? <Skeleton width={56} height={28} /> : value}
          </h4>
        </div>
      </div>
    </div>
  );
}

/** Thin stacked bar: pending | ongoing | complete as a share of the division's assignments. */
function StatusBar({ row }: { row: DivisionWorkloadRow }) {
  const total = row.total_assignments;

  if (total === 0) {
    return (
      <div
        className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-white/[0.06]"
        aria-hidden="true"
      />
    );
  }

  const segments = [
    { key: "pending", count: row.pending, className: "bg-amber-500" },
    { key: "ongoing", count: row.ongoing, className: "bg-sky-500" },
    { key: "complete", count: row.complete, className: "bg-emerald-500" },
  ];

  return (
    <div
      className="flex h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-white/[0.06]"
      role="img"
      aria-label={`${row.pending} pending, ${row.ongoing} ongoing, ${row.complete} complete`}
    >
      {segments.map((s) =>
        s.count > 0 ? (
          <span
            key={s.key}
            className={s.className}
            style={{ width: `${(s.count / total) * 100}%` }}
          />
        ) : null,
      )}
    </div>
  );
}

function StatusCount({
  status,
  count,
}: {
  status: keyof typeof ASSIGNMENT_STATUS_STYLES;
  count: number;
}) {
  const style = ASSIGNMENT_STATUS_STYLES[status];
  return (
    <span
      className={
        count > 0
          ? `font-medium ${style.textClassName}`
          : "text-gray-300 dark:text-gray-600"
      }
    >
      {count.toLocaleString()}
    </span>
  );
}

const COLUMNS: {
  key: DivisionSortKey;
  label: string;
  align: "left" | "right";
}[] = [
  { key: "division_name", label: "Division", align: "left" },
  { key: "total_routed", label: "Routed", align: "right" },
  { key: "total_assignments", label: "Assignments", align: "right" },
  { key: "pending", label: "Pending", align: "right" },
  { key: "ongoing", label: "Ongoing", align: "right" },
  { key: "complete", label: "Complete", align: "right" },
  { key: "completionRate", label: "Completion", align: "right" },
];

/* ── Main component ─────────────────────────────────────────────── */

export default function DivisionWorkload() {
  const { filter, period, status, summary, table } = useDivisionWorkload();

  const cards: MetricCardProps[] = [
    {
      label: "Divisions",
      value: summary.divisionCount.toLocaleString(),
      hint: "Divisions in the system",
      icon: <Building2 className="size-5 text-primary" aria-hidden="true" />,
      iconBg: "bg-[#e0e7ff]",
    },
    {
      label: "Documents Routed",
      value: summary.totalRouted.toLocaleString(),
      hint: "Document routings to divisions in this period. A document routed to two divisions counts twice.",
      icon: <Route className="size-5 text-sky-600" aria-hidden="true" />,
      iconBg: "bg-[#e0f2fe]",
    },
    {
      label: "Assignments",
      value: summary.totalAssignments.toLocaleString(),
      hint: "Notices of action given to divisions in this period",
      icon: <ClipboardList className="size-5 text-amber-600" aria-hidden="true" />,
      iconBg: "bg-[#fef3c7]",
    },
    {
      label: "Completion Rate",
      value: formatPercent(summary.completionRate),
      hint: "Complete assignments ÷ total assignments",
      icon: <CheckCircle2 className="size-5 text-emerald-600" aria-hidden="true" />,
      iconBg: "bg-[#d1fae5]",
    },
  ];

  // Group cards into rows of 2 so mobile is always 2 x 2 (same as SuperAdminUserStats).
  const cardRows: MetricCardProps[][] = [];
  for (let i = 0; i < cards.length; i += 2) {
    cardRows.push(cards.slice(i, i + 2));
  }

  const periodLabel = period
    ? ` (${formatDate(period.startDate)} – ${formatDate(period.endDate)})`
    : "";

  const hasNoData = status.isError || status.isEmpty;

  return (
    // Same vertical rhythm as the Overview tab's grid gap.
    <div className="flex flex-col gap-2 md:gap-3">
      {/* Summary cards: mobile = stacked flex rows, sm+ = grid */}
      <div
        aria-busy={status.isLoading}
        className="flex flex-col gap-2 sm:grid sm:grid-cols-2 xl:grid-cols-4 md:gap-3"
      >
        {cardRows.map((row, i) => (
          <div key={i} className="flex gap-2 sm:contents">
            {row.map((card) => (
              <MetricCard key={card.label} {...card} isLoading={status.isLoading} />
            ))}
          </div>
        ))}
      </div>

      {/* Panel */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
        {/* 1. Header text */}
        <div className="mb-4 min-w-0">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Division Workload
          </h3>
          <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
            {filter.isActive
              ? `Filtered: ${filter.label}`
              : `Documents routed and assignment progress per division · ${filter.label}`}
            {!status.isLoading && periodLabel}
          </p>
        </div>

        {/* 2. Toolbar: search on the left, date filter on the right */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="relative min-w-0 flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={table.search}
              onChange={(e) => table.setSearch(e.target.value)}
              placeholder="Search division"
              aria-label="Search division"
              disabled={hasNoData}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-theme-sm text-gray-700 placeholder:text-gray-400 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/8 dark:bg-white/3 dark:text-gray-200"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <DateRangeFilter
              value={filter.range}
              onChange={filter.setRange}
              placeholder="Filter division workload by date"
              className="max-w-48 sm:max-w-64"
            />
          </div>
        </div>

        {/* 3. Table (fixed height so this tab is as tall as Overview; the list scrolls inside) */}
        {status.isError ? (
          <div
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-200 text-center dark:border-gray-800"
            style={{ height: TABLE_HEIGHT }}
          >
            <p className="px-4 text-theme-sm text-gray-500 dark:text-gray-400">
              {status.errorMessage}
            </p>
            <button
              type="button"
              onClick={status.retry}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-theme-sm text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:text-gray-300 dark:hover:bg-white/5"
            >
              Retry
            </button>
          </div>
        ) : status.isEmpty ? (
          <div
            className="flex items-center justify-center rounded-xl border border-dashed border-gray-200 text-theme-sm text-gray-400 dark:border-gray-800 dark:text-gray-500"
            style={{ height: TABLE_HEIGHT }}
          >
            No divisions found.
          </div>
        ) : (
          <div aria-busy={status.isLoading} style={{ height: TABLE_HEIGHT }}>
            {status.isLoading ? (
              <Skeleton height={TABLE_HEIGHT} borderRadius={12} />
            ) : table.rows.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gray-200 text-theme-sm text-gray-400 dark:border-gray-800 dark:text-gray-500">
                No division matches “{table.search.trim()}”.
              </div>
            ) : (
              <>
                {/* md+: sortable table */}
                <div className="hidden h-full overflow-auto rounded-xl border border-gray-200 custom-scrollbar dark:border-gray-800 md:block">
                  <table className="w-full min-w-[720px] text-theme-sm">
                    <thead className="sticky top-0 z-1 bg-gray-50 dark:bg-gray-900">
                      <tr>
                        {COLUMNS.map((col) => {
                          const isSorted = table.sortKey === col.key;
                          const Icon = !isSorted
                            ? ArrowUpDown
                            : table.sortDirection === "asc"
                              ? ArrowUp
                              : ArrowDown;

                          return (
                            <th
                              key={col.key}
                              scope="col"
                              aria-sort={
                                isSorted
                                  ? table.sortDirection === "asc"
                                    ? "ascending"
                                    : "descending"
                                  : "none"
                              }
                              className={`px-4 py-2.5 text-theme-xs font-medium text-gray-500 dark:text-gray-400 ${
                                col.align === "right" ? "text-right" : "text-left"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => table.toggleSort(col.key)}
                                className={`inline-flex items-center gap-1 hover:text-gray-800 dark:hover:text-white ${
                                  isSorted ? "text-gray-800 dark:text-white" : ""
                                }`}
                              >
                                {col.label}
                                <Icon className="size-3" aria-hidden="true" />
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                      {table.rows.map((row) => (
                        <tr
                          key={row.division_id}
                          // TODO: open a division details panel on row click.
                          className="hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                        >
                          <td className="min-w-56 px-4 py-3">
                            <p className="font-medium text-gray-800 dark:text-white/90">
                              {row.division_name}
                            </p>
                            <div className="mt-1.5 max-w-56">
                              <StatusBar row={row} />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-gray-700 dark:text-gray-300">
                            {row.total_routed.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right font-medium tabular-nums text-gray-800 dark:text-white/90">
                            {row.total_assignments.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            <StatusCount status="PENDING" count={row.pending} />
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            <StatusCount status="ONGOING" count={row.ongoing} />
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            <StatusCount status="COMPLETE" count={row.complete} />
                          </td>
                          <td className="px-4 py-3 text-right font-medium tabular-nums text-gray-800 dark:text-white/90">
                            {formatPercent(row.completionRate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* < md: one card per division */}
                <ul className="h-full space-y-2 overflow-y-auto custom-scrollbar md:hidden">
                  {table.rows.map((row) => (
                    <li
                      key={row.division_id}
                      className="rounded-xl border border-gray-200 p-3 dark:border-gray-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 text-theme-sm font-medium text-gray-800 wrap-break-word dark:text-white/90">
                          {row.division_name}
                        </p>
                        <span className="shrink-0 text-theme-sm font-semibold text-gray-800 dark:text-white/90">
                          {formatPercent(row.completionRate)}
                        </span>
                      </div>

                      <div className="mt-2">
                        <StatusBar row={row} />
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-theme-xs text-gray-500 dark:text-gray-400">
                        <span>
                          {row.total_routed.toLocaleString()} routed ·{" "}
                          {row.total_assignments.toLocaleString()} assignments
                        </span>
                        <span className="flex items-center gap-3">
                          <span>
                            P <StatusCount status="PENDING" count={row.pending} />
                          </span>
                          <span>
                            O <StatusCount status="ONGOING" count={row.ongoing} />
                          </span>
                          <span>
                            C <StatusCount status="COMPLETE" count={row.complete} />
                          </span>
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
