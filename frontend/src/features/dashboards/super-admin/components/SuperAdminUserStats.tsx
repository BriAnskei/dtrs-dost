import { useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import { Link } from "react-router";
import { toast } from "sonner";
import {
  ActiveUsers,
  DeactivatedUsers,
  TotalDivision,
  TotalUsers,
} from "../../../../icons";
import { getApiErrorMessage, isNetworkError } from "../../../../lib/api-error";
import { useSuperAdminUserStatistics } from "../hooks/api/user-super-admmin-user-statistics";

const STATS_ERROR_TOAST_ID = "super-admin-user-stats-error";

// Mobile: flex-auto sizes each card by its content, then shares leftover row
// space, so a card with a big value grows. min-w-0 lets it shrink safely.
// sm+: the card is a grid item, so the flex utilities have no effect.
const CARD_CLASS =
  "min-w-0 flex-auto rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4";

interface MetricCardProps {
  label: string;
  value?: number;
  icon: React.ReactNode;
  iconBg: string;
  isLoading?: boolean;
  /** When set, the whole card becomes a link to this in-app path. */
  to?: string;
}

function MetricCard({
  label,
  value,
  icon,
  iconBg,
  isLoading = false,
  to,
}: MetricCardProps) {
  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        {/* Label is static, so it always renders */}
        <span className="text-sm text-[#4b5563] dark:text-gray-400">{label}</span>
        <h4 className="mt-0.5 whitespace-nowrap font-bold text-[#1f2937] text-title-sm dark:text-white/90">
          {isLoading ? (
            <Skeleton width={56} height={28} />
          ) : value !== undefined ? (
            value.toLocaleString()
          ) : (
            "—"
          )}
        </h4>
      </div>
    </div>
  );

  if (!to) return <div className={CARD_CLASS}>{content}</div>;

  return (
    <Link
      to={to}
      aria-label={`${label}: ${value ?? "unknown"}. View details.`}
      className={`${CARD_CLASS} block transition-colors hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40`}
    >
      {content}
    </Link>
  );
}

export default function SuperAdminUserStats() {
  const { data, isLoading, isError, error, refetch, isFetching } =
    useSuperAdminUserStatistics();

  // Show skeletons on first load, and while retrying after a failure
  // (isLoading is false once a query has errored, so check isFetching too).
  const showSkeleton = isLoading || (isError && isFetching);

  // Surface errors via sonner. A fixed toast id means repeated failures
  // replace the existing toast instead of stacking duplicates.
  useEffect(() => {
    if (!isError) {
      toast.dismiss(STATS_ERROR_TOAST_ID);
      return;
    }

    const message = isNetworkError(error)
      ? "Can't reach the server. Check your connection and try again."
      : getApiErrorMessage(error, "Failed to load user statistics.");

    toast.error(message, {
      id: STATS_ERROR_TOAST_ID,
      action: {
        label: "Retry",
        onClick: () => void refetch(),
      },
    });
  }, [isError, error, refetch]);

  const cards: MetricCardProps[] = [
    {
      label: "Total Users",
      value: data?.total,
      icon: <TotalUsers className="size-5" />,
      iconBg: "bg-[#e0e7ff]",
      to: "/users",
    },
    {
      label: "Active Users",
      value: data?.active,
      icon: <ActiveUsers className="size-5" />,
      iconBg: "bg-[#d1fae5]",
      to: "/users",
    },
    {
      label: "Disabled Users",
      value: data?.disabled,
      icon: <DeactivatedUsers className="size-5" />,
      iconBg: "bg-[#fee2e2]",
      to: "/disable",
    },
    {
      label: "Total Divisions",
      value: data?.totalDivisions,
      icon: <TotalDivision className="size-5" />,
      iconBg: "bg-[#e0f2fe]",
      to: "/divisions",
    },
  ];

  // Group cards into rows of 2 so mobile is always 2 x 2.
  const rows: MetricCardProps[][] = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push(cards.slice(i, i + 2));
  }

  return (
    // Mobile: stacked flex rows. sm+: back to the original grid
    // (each row uses `sm:contents`, so cards become direct grid items).
    <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2 xl:grid-cols-4 md:gap-3">
      {rows.map((row, i) => (
        <div key={i} className="flex gap-2 sm:contents">
          {row.map((c) => (
            <MetricCard key={c.label} {...c} isLoading={showSkeleton} />
          ))}
        </div>
      ))}
    </div>
  );
}
