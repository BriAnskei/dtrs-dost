import { type CSSProperties, type ReactNode, useState } from "react";
import Skeleton from "react-loading-skeleton";
import CursorPaginationBar from "../../../../../components/tables/CursorPaginationBar";
import { THIN_SCROLLBAR } from "../../../../../constant/ThinScrollBar";
import { ASSIGNMENT_PAGE_SIZE_OPTIONS } from "../../constants";
import type { SuperAdminDashboardAssignment } from "../../types/incoming-assignment-dashbaord.type";
import type { AssignmentDayGroup } from "../../utils/group-assignments-by-day";
import AssignmentActivityItem from "./AssignmentActivityItem";

const SKELETON_ROWS = 5;
const LINE = "block leading-none";

function FeedSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="divide-y divide-gray-100 [--base-color:#f3f4f6] [--highlight-color:#e5e7eb] dark:divide-white/[0.05] dark:[--base-color:rgba(255,255,255,0.05)] dark:[--highlight-color:rgba(255,255,255,0.1)]"
    >
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <div key={i} className="flex items-start gap-3 py-4">
          <Skeleton
            width={32}
            height={32}
            borderRadius={8}
            containerClassName="shrink-0 leading-none"
          />
          <div className="flex-1 space-y-2.5">
            <Skeleton width={112} height={14} containerClassName={LINE} />
            <Skeleton width="75%" height={16} containerClassName={LINE} />
            <Skeleton width="50%" height={12} containerClassName={LINE} />
            <Skeleton width="66%" height={12} containerClassName={LINE} />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface AssignmentFeedViewProps {
  filterBar: ReactNode;
  assignments: SuperAdminDashboardAssignment[];
  groups: AssignmentDayGroup[];
  isLoading: boolean;
  isFetching: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  errorMessage: string | null;
  onRetry: () => void;
  hasFilters: boolean;
  /** Changing this sends the list back to the top. */
  scrollKey: string;
  pageIndex: number;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  hasPrevious: boolean;
  hasNext: boolean;
  onFirst: () => void;
  onPrevious: () => void;
  onNext: () => void;
  maxTableHeight?: string;
  maxMobileHeight?: string;
}

export default function AssignmentFeedView({
  filterBar,
  assignments,
  groups,
  isLoading,
  isFetching,
  isPlaceholderData,
  isError,
  errorMessage,
  onRetry,
  hasFilters,
  scrollKey,
  pageIndex,
  pageSize,
  onPageSizeChange,
  hasPrevious,
  hasNext,
  onFirst,
  onPrevious,
  onNext,
  maxTableHeight = "560px",
  maxMobileHeight = "520px",
}: AssignmentFeedViewProps) {
  // Several rows can be open at once.
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const showFooter = !isLoading && !isError && (assignments.length > 0 || pageIndex > 0);
  const showSkeleton = isLoading || isPlaceholderData;

  return (
    <div className="space-y-4">
      <div>{filterBar}</div>

      <div
        key={scrollKey}
        className={`h-[var(--feed-mobile-height)] md:h-[var(--feed-height)] overflow-y-auto pr-1 ${THIN_SCROLLBAR}`}
        style={
          {
            overflowAnchor: "none",
            "--feed-height": maxTableHeight,
            "--feed-mobile-height": maxMobileHeight,
          } as CSSProperties
        }
      >
        {showSkeleton ? (
          <FeedSkeleton />
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-red-200 bg-red-50 px-5 py-10 text-center dark:border-red-900/40 dark:bg-red-900/10"
          >
            <p className="text-theme-sm text-red-600">{errorMessage}</p>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-theme-sm text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:bg-transparent dark:text-gray-300 dark:hover:bg-gray-900"
            >
              Retry
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <p className="py-10 text-center text-theme-sm text-gray-400 dark:text-gray-500">
            {hasFilters
              ? "No assignments match your filters."
              : "No assignments have been created yet."}
          </p>
        ) : (
          <div
            aria-busy={isFetching}
            className={`space-y-5 transition-opacity ${isFetching ? "opacity-60" : ""}`}
          >
            {groups.map((group) => (
              <section key={group.key} aria-label={group.label}>
                <h4 className="mb-1 text-theme-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                  {group.label}
                </h4>
                <ul className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                  {group.items.map((assignment) => (
                    <li key={assignment.id}>
                      <AssignmentActivityItem
                        assignment={assignment}
                        isExpanded={expandedIds.has(assignment.id)}
                        onToggle={toggleExpanded}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>

      {showFooter && (
        <div>
          <CursorPaginationBar
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageSizeOptions={ASSIGNMENT_PAGE_SIZE_OPTIONS}
            onPageSizeChange={onPageSizeChange}
            rowCount={assignments.length}
            hasPrevious={hasPrevious}
            hasNext={hasNext}
            onFirst={onFirst}
            onPrevious={onPrevious}
            onNext={onNext}
            isFetching={isFetching}
            entityName="assignments"
          />
        </div>
      )}
    </div>
  );
}
