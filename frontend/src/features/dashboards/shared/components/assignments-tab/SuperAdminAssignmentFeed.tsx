import type { CSSProperties } from "react";
import Skeleton from "react-loading-skeleton";
import CursorPaginationBar from "../../../../../components/tables/CursorPaginationBar";
import { THIN_SCROLLBAR } from "../../../../../contant/ThinScrollBar";
import { ASSIGNMENT_PAGE_SIZE_OPTIONS } from "../../constants";
import { useAdminAssignmentsFeed } from "../../hooks/use-admin-assignment-feed";
import AdminAssignmentFilters from "./AdminAssignmentFilters";
import AssignmentActivityItem from "./AssignmentActivityItem";

const SKELETON_ROWS = 5;
const LINE = "block leading-none";

/**
 * Colors are set through the library's CSS variables so light/dark mode is
 * handled by Tailwind's `dark:` variant (no SkeletonTheme needed).
 */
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

interface AdminAssignmentFeedProps {
  /** Height of the scrollable list from `md` up. */
  maxTableHeight?: string;
  /** Height of the scrollable list below `md`. */
  maxMobileHeight?: string;
}

/**
 * The list has a fixed height and scrolls inside it, so the card never grows
 * with the data. Filters and the pagination bar stay outside the scroll area.
 */
export default function AdminAssignmentFeed({
  maxTableHeight = "560px",
  maxMobileHeight = "520px",
}: AdminAssignmentFeedProps = {}) {
  const {
    groups,
    assignments,
    isLoading,
    isFetching,
    isPlaceholderData,
    isError,
    errorMessage,
    refetch,
    officeType,
    setOfficeType,
    status,
    setStatus,
    sort,
    setSort,
    hasFilters,
    clearFilters,
    pageIndex,
    pageSize,
    setPageSize,
    hasPrevious,
    hasNext,
    goFirst,
    goPrevious,
    goNext,
    expandedIds,
    toggleExpanded,
  } = useAdminAssignmentsFeed();

  const showFooter = !isLoading && !isError && (assignments.length > 0 || pageIndex > 0);

  // Initial load, or a filter/page-size change while old rows are being held.
  const showSkeleton = isLoading || isPlaceholderData;

  // Changing this key remounts the scroll area, which sends it back to the top
  // whenever the page or any filter changes.
  const scrollKey = `${pageIndex}|${pageSize}|${officeType}|${status}|${sort}`;

  return (
    <div className="space-y-4">
      <div>
        <AdminAssignmentFilters
          officeType={officeType}
          onOfficeTypeChange={setOfficeType}
          status={status}
          onStatusChange={setStatus}
          sort={sort}
          onSortChange={setSort}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      </div>

      {/* Scrollable list */}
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
              onClick={() => void refetch()}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-theme-sm text-gray-700 hover:bg-gray-100 dark:border-gray-800 dark:bg-transparent dark:text-gray-300 dark:hover:bg-white/5"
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
            onPageSizeChange={setPageSize}
            rowCount={assignments.length}
            hasPrevious={hasPrevious}
            hasNext={hasNext}
            onFirst={goFirst}
            onPrevious={goPrevious}
            onNext={goNext}
            isFetching={isFetching}
            entityName="assignments"
          />
        </div>
      )}
    </div>
  );
}
