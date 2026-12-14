import type { CSSProperties } from "react";
import CursorPaginationBar from "../../../../components/tables/CursorPaginationBar";
import { THIN_SCROLLBAR } from "../../../../contant/ThinScrollBar";
import { ASSIGNMENT_PAGE_SIZE_OPTIONS } from "../constants";
import { useSuperAdminAssignmentsFeed } from "../hooks/use-super-admin-assignment-feed";
import AssignmentActivityItem from "./AssignmentActivityItem";
import SuperAdminAssignmentFilters from "./SuperAdminAssignmentFilters";

const SKELETON_ROWS = 5;

function FeedSkeleton() {
  return (
    <div className="divide-y divide-gray-100 dark:divide-white/[0.05]" aria-hidden="true">
      {Array.from({ length: SKELETON_ROWS }, (_, i) => (
        <div key={i} className="flex animate-pulse items-start gap-3 py-4">
          <div className="size-8 shrink-0 rounded-lg bg-gray-100 dark:bg-white/5" />
          <div className="flex-1 space-y-2.5">
            <div className="h-3.5 w-28 rounded bg-gray-100 dark:bg-white/5" />
            <div className="h-4 w-3/4 rounded bg-gray-100 dark:bg-white/5" />
            <div className="h-3 w-1/2 rounded bg-gray-100 dark:bg-white/5" />
            <div className="h-3 w-2/3 rounded bg-gray-100 dark:bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface SuperAdminAssignmentFeedProps {
  /** Height of the scrollable list from `md` up. */
  maxTableHeight?: string;
  /** Height of the scrollable list below `md`. */
  maxMobileHeight?: string;
}

/**
 * The list has a fixed height and scrolls inside it, so the card never grows
 * with the data. Filters and the pagination bar stay outside the scroll area.
 */
export default function SuperAdminAssignmentFeed({
  maxTableHeight = "560px",
  maxMobileHeight = "520px",
}: SuperAdminAssignmentFeedProps = {}) {
  const {
    groups,
    assignments,
    isLoading,
    isFetching,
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
  } = useSuperAdminAssignmentsFeed();

  const showFooter = !isLoading && !isError && (assignments.length > 0 || pageIndex > 0);

  // Changing this key remounts the scroll area, which sends it back to the top
  // whenever the page or any filter changes.
  const scrollKey = `${pageIndex}|${pageSize}|${officeType}|${status}|${sort}`;

  return (
    <div className="space-y-4">
      <div>
        <SuperAdminAssignmentFilters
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
        {isLoading ? (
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
