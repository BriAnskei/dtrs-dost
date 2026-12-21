import { CheckCircle2, Clock, type LucideIcon, Upload, XCircle } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { Link } from "react-router";
import type {
  QueueStatus,
  QueueStatusKey,
} from "../hooks/user-reciever-dashboard-overview";

// TODO: set to your My Uploads route to make the cards clickable, like the admin ones.
const MY_UPLOADS_PATH: string | undefined = undefined;

const CARD_CLASS =
  "block min-w-0 flex-auto basis-[calc(50%-0.25rem)] rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4";

const CARD_META: Record<
  QueueStatusKey | "total",
  { label: string; icon: LucideIcon; iconClass: string; iconBg: string }
> = {
  total: {
    label: "Total uploads",
    icon: Upload,
    iconClass: "text-[#3b82f6]",
    iconBg: "bg-[#e0e7ff]",
  },
  pending: {
    label: "Awaiting review",
    icon: Clock,
    iconClass: "text-[#f59e0b]",
    iconBg: "bg-[#fef3c7]",
  },
  approved: {
    label: "Approved uploads",
    icon: CheckCircle2,
    iconClass: "text-[#10b981]",
    iconBg: "bg-[#d1fae5]",
  },
  invalidated: {
    label: "Invalidated uploads",
    icon: XCircle,
    iconClass: "text-[#ef4444]",
    iconBg: "bg-[#fee2e2]",
  },
};

interface Props {
  statuses: QueueStatus[];
  total?: number;
  isLoading: boolean;
}

export default function ReceiverOverviewMetrics({ statuses, total, isLoading }: Props) {
  const cards = [{ key: "total" as const, count: total }, ...statuses];

  return (
    <div
      aria-busy={isLoading}
      className="flex flex-wrap gap-2 sm:grid sm:grid-cols-2 md:gap-3 xl:grid-cols-4"
    >
      {cards.map(({ key, count }) => {
        const { label, icon: Icon, iconClass, iconBg } = CARD_META[key];
        const body = (
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
            >
              <Icon className={`size-5 ${iconClass}`} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="block text-sm text-[#4b5563] dark:text-gray-400">
                {label}
              </span>
              <span className="mt-0.5 block text-title-sm font-bold text-[#1f2937] dark:text-white/90">
                {isLoading ? (
                  <Skeleton width={56} height={28} />
                ) : (
                  (count?.toLocaleString() ?? "—")
                )}
              </span>
            </div>
          </div>
        );

        return MY_UPLOADS_PATH ? (
          <Link
            key={key}
            to={MY_UPLOADS_PATH}
            className={`${CARD_CLASS} transition-colors hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40`}
          >
            {body}
          </Link>
        ) : (
          <div key={key} className={CARD_CLASS}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
