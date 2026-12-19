import { Plus, Trash2 } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { formatDateTime } from "../../../../../utils/dateFormatter";
import type { OutgoingRoutedDivisionsState } from "../hooks/use-outgoing-routed-divisions-section";
import type { OutgoingDocumentRoutedDivision } from "../../shared/types/outgoing-document.types";

interface OutgoingRoutedDivisionsSectionProps {
  routing: OutgoingRoutedDivisionsState;
  onRoute: () => void;
  /** When set, the Distribute button is disabled and this explains why. */
  routeDisabledReason?: string;
  /** Opens the remove-confirmation dialog for one distributed division. */
  onRemove: (division: OutgoingDocumentRoutedDivision) => void;
  /** When set, the per-row remove buttons are disabled and this explains why. */
  removeDisabledReason?: string;
}

/** Compact list that lives inside the Details panel (no extra card, so the viewport-fit layout holds). */
export default function OutgoingRoutedDivisionsSection({
  routing,
  onRoute,
  routeDisabledReason,
  onRemove,
  removeDisabledReason,
}: OutgoingRoutedDivisionsSectionProps) {
  const { divisions, isLoading, isError, retry } = routing;

  return (
    <div className="space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-theme-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Distributed to
          {!isLoading && !isError && divisions.length > 0 && (
            <span className="ml-1.5 font-medium normal-case tracking-normal text-gray-400 dark:text-gray-500">
              ({divisions.length})
            </span>
          )}
        </h3>

        <button
          type="button"
          onClick={onRoute}
          disabled={Boolean(routeDisabledReason)}
          title={routeDisabledReason}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-theme-xs font-medium text-gray-600 transition-colors hover:border-gray-300 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/8 dark:text-gray-300 dark:hover:text-white/90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Distribute
        </button>
      </div>

      {isLoading ? (
        <div role="status" aria-busy="true" aria-label="Loading distribution list">
          <Skeleton height={36} count={2} className="mb-2" />
        </div>
      ) : isError ? (
        <p role="alert" className="text-theme-sm text-gray-500 dark:text-gray-400">
          Couldn&apos;t load the distribution list.{" "}
          <button
            type="button"
            onClick={retry}
            className="rounded font-medium text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-secondary"
          >
            Retry
          </button>
        </p>
      ) : divisions.length === 0 ? (
        <p className="text-theme-sm italic text-gray-500 dark:text-gray-400">
          Not distributed to any division yet.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100 dark:divide-white/8 dark:border-white/8">
          {divisions.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <span
                title={d.division_name}
                className="min-w-0 truncate text-theme-sm font-medium text-gray-700 dark:text-gray-200"
              >
                {d.division_name}
              </span>

              <div className="flex shrink-0 items-center gap-2">
                <time
                  dateTime={d.routed_at}
                  className="text-theme-xs text-gray-400 dark:text-gray-500"
                >
                  {formatDateTime(d.routed_at)}
                </time>

                <button
                  type="button"
                  onClick={() => onRemove(d)}
                  disabled={Boolean(removeDisabledReason)}
                  title={
                    removeDisabledReason ?? `Remove distribution to ${d.division_name}`
                  }
                  aria-label={`Remove distribution to ${d.division_name}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-error-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-error-500/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-gray-400 dark:text-gray-500 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
