import AdminAssignmentFilters from "../../shared/components/assignments-tab/AdminAssignmentFilters";
import AssignmentFeedView from "../../shared/components/assignments-tab/AssignmentFeedView";
import { useDivisionAssignmentFeed } from "../hooks/use-division-assignment-feed";

export default function DivisionAssignmentFeed() {
  const feed = useDivisionAssignmentFeed();

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03] sm:p-5">
      <h3 className="mb-3 text-base font-semibold text-gray-800 dark:text-white/90">
        Assignment Activity
      </h3>

      <AssignmentFeedView
        {...feed}
        maxTableHeight="max(320px, calc(100dvh - 22rem))"
        scrollKey={`${feed.pageIndex}|${feed.pageSize}|${feed.status}|${feed.sort}`}
        onRetry={() => void feed.refetch()}
        onPageSizeChange={feed.setPageSize}
        onFirst={feed.goFirst}
        onPrevious={feed.goPrevious}
        onNext={feed.goNext}
        filterBar={
          <AdminAssignmentFilters
            status={feed.status}
            onStatusChange={feed.setStatus}
            sort={feed.sort}
            onSortChange={feed.setSort}
            hasFilters={feed.hasFilters}
            onClear={feed.clearFilters}
          />
        }
      />
    </section>
  );
}
