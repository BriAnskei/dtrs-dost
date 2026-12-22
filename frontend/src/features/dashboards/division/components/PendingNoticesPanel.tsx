import { Link } from "react-router";
import CursorPaginationBar from "../../../../components/tables/CursorPaginationBar";
import PaginatedTableShell from "../../../../components/tables/PaginatedTableShell";
import type { TableShellColumn } from "../../../../components/tables/TableShell";
import { formatDateTime } from "../../../../utils/dateFormatter";
import {
  NOTICE_PAGE_SIZE_OPTIONS,
  usePendingNoticesTable,
} from "../hooks/use-pending-notices-table";
import type { DivisionPendingNotice } from "../types/division-dashboard-overview.types";

const ROUTED_DOCUMENTS_PATH = "/division/routed-documents";

/** Calendar days between the creation date and today, in local time. */
function formatAge(iso: string): string {
  const toDay = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.max(
    0,
    Math.round((toDay(new Date()) - toDay(new Date(iso))) / 86_400_000),
  );
  if (days === 0) return "Today";
  return days === 1 ? "1 day" : `${days} days`;
}

// The code is the key piece of data, so it leads. The subject sits under it, smaller.
function DocumentCell({ notice }: { notice: DivisionPendingNotice }) {
  return (
    <div className="min-w-0 leading-tight">
      <span className="block whitespace-nowrap font-mono text-theme-xs font-semibold text-primary dark:text-secondary">
        {notice.code}
      </span>
      <span
        className="mt-0.5 block max-w-[200px] truncate text-[11px] text-gray-500 dark:text-gray-400"
        title={notice.subject}
      >
        {notice.subject}
      </span>
    </div>
  );
}

function Age({ createdAt }: { createdAt: string }) {
  return (
    <time
      dateTime={createdAt}
      title={formatDateTime(createdAt)}
      className="whitespace-nowrap text-theme-xs text-gray-600 dark:text-gray-300"
    >
      {formatAge(createdAt)}
    </time>
  );
}

const columns: TableShellColumn<DivisionPendingNotice>[] = [
  {
    label: "Document",
    width: "w-52",
    withSubline: true,
    render: (row) => <DocumentCell notice={row} />,
  },
  {
    label: "Notice",
    width: "w-40",
    render: (row) => (
      <span
        className="block max-w-[180px] truncate text-theme-xs text-gray-700 dark:text-gray-300"
        title={row.notice_of_action}
      >
        {row.notice_of_action}
      </span>
    ),
  },
  {
    label: "Age",
    width: "w-20",
    render: (row) => <Age createdAt={row.created_at} />,
  },
];

export default function PendingNoticesPanel() {
  const table = usePendingNoticesTable();

  return (
    <section className="h-full rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
            Pending notices
          </h3>
          <p className="mt-0.5 text-theme-xs text-gray-500 dark:text-gray-400">
            Assignments still awaiting action in your division, oldest first.
          </p>
        </div>

        <Link
          to={ROUTED_DOCUMENTS_PATH}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-theme-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.05]"
        >
          View more <span aria-hidden="true">→</span>
        </Link>
      </div>

      <PaginatedTableShell<DivisionPendingNotice>
        columns={columns}
        data={table.notices}
        isLoading={table.isLoading}
        isFetching={table.isFetching}
        isError={table.isError}
        error={table.error}
        onRetry={() => void table.refetch()}
        entityName="pending notices"
        emptyMessage="No pending notices."
        getRowKey={(row) => row.id}
        maxTableHeight="320px"
        maxMobileHeight="380px"
        tableSkeletonRows={5}
        mobileSkeletonCount={3}
        renderToolbar={() => null}
        renderFooter={() => (
          <CursorPaginationBar
            pageIndex={table.pageIndex}
            pageSize={table.pageSize}
            pageSizeOptions={NOTICE_PAGE_SIZE_OPTIONS}
            onPageSizeChange={table.setPageSize}
            rowCount={table.notices.length}
            hasPrevious={table.hasPrevious}
            hasNext={table.hasNext}
            onFirst={table.goFirst}
            onPrevious={table.goPrevious}
            onNext={table.goNext}
            isFetching={table.isFetching}
            entityName="pending notices"
          />
        )}
        renderMobileCard={(row) => (
          <div
            key={row.id}
            className="space-y-1.5 rounded-xl border border-gray-200 p-3 dark:border-white/[0.08]"
          >
            <div className="flex items-start justify-between gap-2">
              <DocumentCell notice={row} />
              <Age createdAt={row.created_at} />
            </div>
            <p className="text-theme-xs text-gray-700 dark:text-gray-300">
              {row.notice_of_action}
            </p>
          </div>
        )}
      />
    </section>
  );
}
