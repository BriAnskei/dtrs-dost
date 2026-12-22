import type { ApexOptions } from "apexcharts";
import Chart from "react-apexcharts";
import Skeleton from "react-loading-skeleton";
import type { DivisionDashboardAssignmentCounts } from "../types/division-dashboard-overview.types";

const DONUT_SIZE = 190;

interface Props {
  data?: DivisionDashboardAssignmentCounts;
  isLoading: boolean;
}

export default function DivisionAssignmentStatus({ data, isLoading }: Props) {
  const items = [
    {
      label: "Pending",
      count: data?.pending_assignments ?? 0,
      color: "var(--color-warning)",
    },
    {
      label: "On-Going",
      count: data?.ongoing_assignments ?? 0,
      color: "var(--color-secondary)",
    },
    {
      label: "Completed",
      count: data?.completed_assignments ?? 0,
      color: "var(--color-success)",
    },
  ];
  const total = data?.total_assignments ?? 0;

  const options: ApexOptions = {
    chart: {
      type: "donut",
      fontFamily: "Outfit, sans-serif",
      sparkline: { enabled: true },
    },
    colors: items.map((i) => i.color),
    labels: items.map((i) => i.label),
    legend: { show: false },
    dataLabels: { enabled: false },
    // Painted in the card color to leave a small gap between slices.
    stroke: { width: 4, colors: ["#ffffff"] },
    plotOptions: {
      pie: {
        expandOnClick: false,
        donut: {
          size: "76%",
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: "12px",
              color: "var(--color-gray-400)",
              offsetY: 18,
            },
            value: {
              show: true,
              fontSize: "28px",
              fontWeight: 700,
              color: "var(--color-text)",
              offsetY: -10,
            },
            total: {
              show: true,
              showAlways: true,
              label: "Total",
              fontSize: "12px",
              color: "var(--color-gray-400)",
              formatter: () => total.toLocaleString(),
            },
          },
        },
      },
    },
    tooltip: { y: { formatter: (v) => `${v.toLocaleString()} assignments` } },
  };

  return (
    <section
      aria-busy={isLoading}
      className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <div className="mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
          Assignment status
        </h3>
        <p className="mt-0.5 text-theme-xs text-gray-500 dark:text-gray-400">
          Where your division's assignments stand
        </p>
      </div>

      {!isLoading && !data ? (
        <p className="py-10 text-center text-theme-sm text-gray-400">
          Status counts are unavailable.
        </p>
      ) : (
        <>
          {/* Chart on top */}
          <div
            className="mx-auto shrink-0"
            style={{ width: DONUT_SIZE, height: DONUT_SIZE }}
          >
            {isLoading ? (
              <Skeleton circle width={DONUT_SIZE} height={DONUT_SIZE} />
            ) : total === 0 ? (
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-[12px] border-gray-100 dark:border-white/[0.06]">
                <span className="text-2xl font-bold text-gray-800 dark:text-white/90">
                  0
                </span>
                <span className="text-theme-xs text-gray-400">Total</span>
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

          {/* Status details below */}
          <div className="mt-auto space-y-3 pt-4">
            {items.map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-theme-sm text-gray-600 dark:text-gray-400">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-theme-sm font-medium text-gray-800 dark:text-white/90">
                      {isLoading ? (
                        <Skeleton width={56} />
                      ) : (
                        `${item.count.toLocaleString()} · ${pct}%`
                      )}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-white/[0.05]">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: isLoading ? "0%" : `${pct}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
