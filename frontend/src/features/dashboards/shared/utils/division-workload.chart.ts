import type { ApexOptions } from "apexcharts";

/** Same hues as ASSIGNMENT_STATUS_STYLES (amber / sky / emerald) so chart and badges match. */
export const DIVISION_STATUS_COLORS = {
  pending: "#f59e0b",
  ongoing: "#0ea5e9",
  complete: "#10b981",
} as const;

export const DIVISION_CHART_LEGEND = [
  { label: "Pending", color: DIVISION_STATUS_COLORS.pending },
  { label: "Ongoing", color: DIVISION_STATUS_COLORS.ongoing },
  { label: "Complete", color: DIVISION_STATUS_COLORS.complete },
] as const;

/** Past ~10 bars a chart gets hard to read, so the table below carries the full list. */
export const DIVISION_CHART_MAX_BARS = 10;

const ROW_HEIGHT = 40;
const CHART_PADDING = 56;
const MAX_LABEL_LENGTH = 26;

export const getDivisionChartHeight = (rowCount: number) =>
  Math.max(180, rowCount * ROW_HEIGHT + CHART_PADDING);

const truncate = (value: string) =>
  value.length > MAX_LABEL_LENGTH ? `${value.slice(0, MAX_LABEL_LENGTH - 1)}…` : value;

/**
 * Horizontal stacked bars. Full division names stay in `categories` (so the tooltip
 * shows them in full); only the axis labels are truncated.
 */
export function buildDivisionChartOptions(categories: string[]): ApexOptions {
  return {
    chart: {
      type: "bar",
      stacked: true,
      fontFamily: "Outfit, sans-serif",
      toolbar: { show: false },
      animations: { enabled: true, speed: 300 },
    },
    colors: [
      DIVISION_STATUS_COLORS.pending,
      DIVISION_STATUS_COLORS.ongoing,
      DIVISION_STATUS_COLORS.complete,
    ],
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "62%",
        borderRadius: 4,
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "last",
      },
    },
    dataLabels: {
      enabled: true,
      formatter: (value: string | number | number[]) =>
        Number(value) > 0 ? String(value) : "",
      style: { fontSize: "11px", fontWeight: 500, colors: ["#ffffff"] },
    },
    stroke: { width: 1, colors: ["transparent"] },
    grid: {
      strokeDashArray: 3,
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: false } },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { formatter: (value: string) => String(Math.round(Number(value))) },
    },
    yaxis: {
      labels: {
        maxWidth: 180,
        formatter: (value: number | string) => truncate(String(value)),
      },
    },
    legend: { show: false },
    tooltip: { shared: true, intersect: false },
  };
}
