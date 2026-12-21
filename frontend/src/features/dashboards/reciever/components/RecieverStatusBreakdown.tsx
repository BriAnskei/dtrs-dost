import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import type {
  QueueStatus,
  QueueStatusKey,
} from "../hooks/user-reciever-dashboard-overview";

const COLORS: Record<QueueStatusKey, string> = {
  pending: "var(--color-warning)",
  approved: "var(--color-success)",
  invalidated: "var(--color-danger)",
};

interface Props {
  statuses: QueueStatus[];
  total?: number;
  isLoading: boolean;
}

export default function ReceiverStatusBreakdown({ statuses, total, isLoading }: Props) {
  const series = statuses.map((s) => s.count ?? 0);
  const sum = series.reduce((a, b) => a + b, 0);

  const options: ApexOptions = {
    chart: { fontFamily: "Outfit, sans-serif", type: "donut" },
    colors: statuses.map((s) => COLORS[s.key]),
    labels: statuses.map((s) => s.label),
    legend: { show: false },
    dataLabels: { enabled: false },
    stroke: { width: 0 },
    plotOptions: {
      pie: {
        donut: {
          size: "74%",
          labels: {
            show: true,
            value: { fontSize: "28px", fontWeight: 700, color: "var(--color-text)" },
            total: {
              show: true,
              showAlways: true,
              label: "Total",
              color: "var(--color-gray-400)",
              formatter: () => (total ?? sum).toLocaleString(),
            },
          },
        },
      },
    },
    tooltip: { y: { formatter: (val) => `${val.toLocaleString()} uploads` } },
  };

  return (
    <section
      aria-busy={isLoading}
      className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
        Status breakdown
      </h3>
      <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
        Where your uploads are in review
      </p>

      <div className="relative mt-4 min-h-[220px] flex-1">
        <div className="absolute inset-0 flex items-center justify-center">
          {isLoading ? (
            <Skeleton circle width={200} height={200} />
          ) : sum === 0 ? (
            <p className="text-theme-sm text-gray-400 dark:text-gray-500">
              {total === undefined ? "No data available" : "No uploads in this period"}
            </p>
          ) : (
            <div className="h-full w-full">
              <Chart
                options={options}
                series={series}
                type="donut"
                height="100%"
                width="100%"
              />
            </div>
          )}
        </div>
      </div>

      <ul className="mt-4 flex-shrink-0 space-y-2.5 border-t border-gray-100 pt-4 dark:border-white/[0.05]">
        {statuses.map((s) => (
          <li key={s.key} className="flex items-center gap-2.5 text-theme-sm">
            <span
              className="h-3 w-3 flex-shrink-0 rounded-full"
              style={{ backgroundColor: COLORS[s.key] }}
              aria-hidden="true"
            />
            <span className="flex-1 text-gray-600 dark:text-gray-300">{s.label}</span>
            <span className="font-semibold text-gray-800 dark:text-white/90">
              {s.count?.toLocaleString() ?? "—"}
            </span>
            <span className="w-10 text-right text-gray-400 dark:text-gray-500">
              {sum > 0 ? Math.round(((s.count ?? 0) / sum) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
