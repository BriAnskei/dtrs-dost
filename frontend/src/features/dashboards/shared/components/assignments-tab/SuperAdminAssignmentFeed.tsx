import { useAdminAssignmentsFeed } from "../../hooks/use-admin-assignment-feed";
import AdminAssignmentFilters from "./AdminAssignmentFilters";
import AssignmentFeedView from "./AssignmentFeedView";

interface AdminAssignmentFeedProps {
  maxTableHeight?: string;
  maxMobileHeight?: string;
}

export default function AdminAssignmentFeed(props: AdminAssignmentFeedProps) {
  const feed = useAdminAssignmentsFeed();

  return (
    <AssignmentFeedView
      {...props}
      {...feed}
      scrollKey={`${feed.pageIndex}|${feed.pageSize}|${feed.officeType}|${feed.status}|${feed.sort}`}
      onRetry={() => void feed.refetch()}
      onPageSizeChange={feed.setPageSize}
      onFirst={feed.goFirst}
      onPrevious={feed.goPrevious}
      onNext={feed.goNext}
      filterBar={
        <AdminAssignmentFilters
          officeType={feed.officeType}
          onOfficeTypeChange={feed.setOfficeType}
          status={feed.status}
          onStatusChange={feed.setStatus}
          sort={feed.sort}
          onSortChange={feed.setSort}
          hasFilters={feed.hasFilters}
          onClear={feed.clearFilters}
        />
      }
    />
  );
}
