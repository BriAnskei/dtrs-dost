import type { ApexOptions } from "apexcharts";

export const CHART_HEIGHT = 260;

export const CHART_LEGEND = [
  { label: "Total", color: "var(--color-primary)" },
  { label: "Incoming", color: "var(--color-success)" },
  { label: "Outgoing", color: "var(--color-secondary)" },
];

export function buildChartOptions(categories: string[]): ApexOptions {
  return {
    legend: { show: false },
    colors: CHART_LEGEND.map((l) => l.color),
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: CHART_HEIGHT,
      type: "area",
      toolbar: { show: false },
    },
    stroke: { curve: "smooth", width: [2, 2, 2] },
    fill: {
      type: "gradient",
      gradient: { opacityFrom: 0.45, opacityTo: 0 },
    },
    markers: { size: 0, hover: { size: 5 } },
    dataLabels: { enabled: false },
    grid: {
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
      borderColor: "var(--color-gray-100)",
    },
    xaxis: {
      type: "category",
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: {
          fontSize: "11px",
          colors: Array(categories.length).fill("var(--color-gray-400)"),
        },
      },
    },
    yaxis: {
      min: 0,
      // Counts are whole numbers, so don't let the axis show 0.5, 1.5, etc.
      decimalsInFloat: 0,
      labels: {
        style: { fontSize: "11px", colors: ["var(--color-gray-400)"] },
      },
    },
    tooltip: {
      x: { show: true },
      y: { formatter: (value: number) => value.toLocaleString() },
    },
  };
}
