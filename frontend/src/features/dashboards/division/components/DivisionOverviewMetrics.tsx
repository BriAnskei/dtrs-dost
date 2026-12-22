import { CheckCircle2, Clock, Inbox, Timer } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { Link } from "react-router";
import type { DivisionDashboardSummary } from "../types/division-dashboard-overview.types";

interface Props {
  data?: DivisionDashboardSummary;
  isLoading: boolean;
}

const MINUTES_PER_DAY = 24 * 60;

/** Format a number with at most one decimal, e.g. 15.8 / 2 / 2.3 */
const oneDecimal = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 1 });

/**
 * The API returns the average in (fractional) days. Show it in the unit that
 * reads best: minutes under an hour, hours under a day, days otherwise.
 */
function formatTurnaround(days: number | null | undefined): string | undefined {
  if (days == null) return undefined;

  const totalMinutes = Math.round(days * MINUTES_PER_DAY);

  if (totalMinutes < 1) return "< 1 min";
  if (totalMinutes < 60) return `${totalMinutes} min`;

  if (totalMinutes < MINUTES_PER_DAY) {
    const hours = Math.round(totalMinutes / 6) / 10; // 1 decimal
    // 23.96 hrs rounds to 24: that is a day, so fall through.
    if (hours < 24) return `${oneDecimal(hours)} ${hours === 1 ? "hr" : "hrs"}`;
  }

  const roundedDays = Math.round(days * 10) / 10;
  return `${oneDecimal(roundedDays)} ${roundedDays === 1 ? "day" : "days"}`;
}

const CARD_CLASS =
  "min-w-0 rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4";

interface MetricCard {
  label: string;
  value?: string | number;
  icon: React.ReactNode;
  iconBg: string;
  title?: string;
  /** When set, clicking the card navigates to this in-app path. */
  to?: string;
  isLoading?: boolean;
}

function MetricCard({ label, value, icon, iconBg, title, to, isLoading }: MetricCard) {
  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-sm text-[#4b5563] dark:text-gray-400">{label}</span>
        <span className="mt-0.5 block text-title-sm font-bold text-[#1f2937] dark:text-white/90">
          {isLoading ? <Skeleton width={56} height={28} /> : (value ?? "—")}
        </span>
      </div>
    </div>
  );

  const base = (
    <div className={CARD_CLASS} title={title}>
      {content}
    </div>
  );

  if (!to) return base;

  return (
    <Link
      to={to}
      title={title}
      aria-label={`${label}: ${value ?? "unknown"}. View details.`}
      className={`${CARD_CLASS} block transition-colors hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40`}
    >
      {content}
    </Link>
  );
}

export default function DivisionOverviewMetrics({ data, isLoading }: Props) {
  const turnaround = data?.average_turnaround_days;

  const cards: MetricCard[] = [
    {
      label: "Pending Assignments",
      value: data?.pending_assignments.toLocaleString(),
      icon: <Clock className="size-5 text-[#f59e0b]" />,
      iconBg: "bg-[#fef3c7]",
    },
    {
      label: "Routed Documents",
      value: data?.routed_incoming_documents.toLocaleString(),
      icon: <Inbox className="size-5 text-[#0284c7]" />,
      iconBg: "bg-[#e0f2fe]",
      to: "/division/routed-documents",
    },
    {
      label: "Completed Assignments",
      value: data?.completed_assignments.toLocaleString(),
      icon: <CheckCircle2 className="size-5 text-[#10b981]" />,
      iconBg: "bg-[#d1fae5]",
    },
    {
      label: "Avg. Turnaround",
      value: formatTurnaround(turnaround),
      // Hover shows the exact figure and what it measures.
      title:
        turnaround != null
          ? `${turnaround} days on average from assignment to action taken`
          : "No completed assignments with an action date in this period",
      icon: <Timer className="size-5 text-primary dark:text-secondary" />,
      iconBg: "bg-[#e0e7ff]",
    },
  ];

  return (
    <div aria-busy={isLoading} className="grid grid-cols-2 gap-2 md:gap-3 xl:grid-cols-4">
      {cards.map((card) => (
        <MetricCard key={card.label} {...card} isLoading={isLoading} />
      ))}
    </div>
  );
}
