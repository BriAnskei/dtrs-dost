import Skeleton from "react-loading-skeleton";
import { useNavigate } from "react-router";
import type { AdminOverviewData } from "../hooks/use-admin-document-overview";

// ── Icons ─────────────────────────────────────────────────────────────
function FolderIcon({ className }: { className?: string }) {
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
        d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
      />
    </svg>
  );
}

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

function ValidationIcon({ className }: { className?: string }) {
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
        d="M9 12l2 2 4-4m5 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

// ── Card ──────────────────────────────────────────────────────────────
interface MetricCardProps {
  label: string;
  value?: number;
  icon: React.ReactNode;
  iconBg: string;
  isLoading?: boolean;
  /** Makes the whole card a button (used for the validation queue). */
  onClick?: () => void;
  actionLabel?: string;
}

const CARD_CLASS =
  "rounded-2xl border border-[#fee8d6] bg-[#fffaf5] p-3.5 dark:border-gray-800 dark:bg-white/[0.03] md:p-4";

function MetricCard({
  label,
  value,
  icon,
  iconBg,
  isLoading = false,
  onClick,
  actionLabel,
}: MetricCardProps) {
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
          {isLoading ? (
            <Skeleton width={56} height={28} />
          ) : value !== undefined ? (
            value.toLocaleString()
          ) : (
            "—"
          )}
        </span>
      </div>
    </div>
  );

  if (!onClick) return <div className={CARD_CLASS}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${value ?? "unknown"}. ${actionLabel ?? ""}`.trim()}
      className={`${CARD_CLASS} w-full text-left transition-colors hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40`}
    >
      {content}
    </button>
  );
}

// ── Component ─────────────────────────────────────────────────────────
interface AdminOverviewMetricsProps {
  data?: AdminOverviewData;
  isLoading?: boolean;
}

export default function AdminOverviewMetrics({
  data,
  isLoading = false,
}: AdminOverviewMetricsProps) {
  const navigate = useNavigate();

  const cards: MetricCardProps[] = [
    {
      label: "Total Documents",
      value: data?.totalDocuments,
      icon: <FolderIcon className="size-5 text-primary dark:text-secondary" />,
      iconBg: "bg-[#e0e7ff]",
    },
    {
      label: "Incoming",
      value: data?.incomingDocuments,
      icon: <InboxIcon className="size-5 text-[#10b981]" />,
      iconBg: "bg-[#d1fae5]",
    },
    {
      label: "Outgoing",
      value: data?.outgoingDocuments,
      icon: <OutboxIcon className="size-5 text-[#0284c7]" />,
      iconBg: "bg-[#e0f2fe]",
    },
    {
      label: "Queue for Validation",
      value: data?.validationQueue,
      icon: <ValidationIcon className="size-5 text-[#f59e0b]" />,
      iconBg: "bg-[#fef3c7]",
      onClick: () => navigate("/upload-queue"),
      actionLabel: "Open the validation queue.",
    },
  ];

  return (
    <div
      aria-busy={isLoading}
      className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4 md:gap-3"
    >
      {cards.map((c) => (
        <MetricCard key={c.label} {...c} isLoading={isLoading} />
      ))}
    </div>
  );
}
