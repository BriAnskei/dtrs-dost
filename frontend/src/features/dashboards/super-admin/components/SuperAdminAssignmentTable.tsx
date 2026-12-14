import { formatDate } from "@fullcalendar/core/index.js";
import { ChevronRight } from "lucide-react";
import TableShell, {
  type TableShellColumn,
} from "../../../../components/tables/TableShell";
import type { TableShellProp } from "../../../../type/table-shell-prop";
import { useSuperAdminAssignmentsTable } from "../hooks/use-super-admin-assignments-table";
import type { SuperAdminDashboardAssignment } from "../types/super-admin-dashboard-assignment.type";
import { getOfficeLabel } from "../utils/format-assignmments";
import AssignmentStatusBadge from "./AssignmentStatusBadge";
import SuperAdminAssignmentDetailPanel from "./SuperAdminAssignmentDetailPanel";
import SuperAdminAssignmentFilters from "./SuperAdminAssignmentFilters";

export default function SuperAdminAssignmentsTable({
  maxTableHeight = "560px",
  maxMobileHeight = "520px",
}: TableShellProp = {}) {
  const {
    isLoading,
    isError,
    error,
    assignments,
    hasNextPage,
    isFetchingNextPage,
    officeType,
    setOfficeType,
    status,
    setStatus,
    sort,
    setSort,
    hasFilters,
    clearFilters,
    mobileScrollRef,
    mobileSentinelRef,
    desktopScrollRef,
    desktopSentinelRef,
    detailTarget,
    openDetails,
    closeDetails,
  } = useSuperAdminAssignmentsTable();

  const columns: TableShellColumn<SuperAdminDashboardAssignment>[] = [
    {
      label: "Tracking No.",
      width: "w-28",
      render: (row) => (
        <span className="font-medium text-primary text-theme-sm dark:text-secondary whitespace-nowrap">
          {row.incoming_document.tracking_sequence}
        </span>
      ),
    },
    {
      label: "Subject",
      width: "w-56",
      render: (row) => (
        <span
          className="block truncate max-w-[280px] text-gray-800 text-theme-sm dark:text-white/90"
          title={row.incoming_document.subject}
        >
          {row.incoming_document.subject}
        </span>
      ),
    },
    {
      label: "Routed To",
      width: "w-36",
      render: (row) => (
        <span
          className="block truncate max-w-[180px] text-gray-700 text-theme-sm dark:text-gray-300"
          title={getOfficeLabel(row)}
        >
          {getOfficeLabel(row)}
        </span>
      ),
    },
    {
      label: "Notice of Action",
      width: "w-44",
      render: (row) => (
        <span
          className="block truncate max-w-[220px] text-gray-500 text-theme-sm dark:text-gray-400"
          title={row.notice_of_action}
        >
          {row.notice_of_action}
        </span>
      ),
    },
    {
      label: "Status",
      width: "w-24",
      render: (row) => <AssignmentStatusBadge status={row.status} />,
    },
    {
      label: "Assigned On",
      width: "w-28",
      render: (row) => (
        <span className="text-gray-500 text-theme-sm dark:text-gray-400 whitespace-nowrap">
          {formatDate(row.created_at)}
        </span>
      ),
    },
    {
      label: "",
      width: "w-24",
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            // Row click already opens the panel; don't fire it twice.
            e.stopPropagation();
            openDetails(row);
          }}
          aria-label={`View details for ${row.incoming_document.tracking_sequence}`}
          className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-theme-xs font-medium text-gray-700 hover:bg-gray-100 dark:border-white/8 dark:text-gray-300 dark:hover:bg-white/5 whitespace-nowrap transition-colors"
        >
          View
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ),
    },
  ];

  return (
    <>
      <TableShell<SuperAdminDashboardAssignment>
        columns={columns}
        data={assignments}
        isLoading={isLoading}
        isError={isError}
        error={error}
        entityName="assignments"
        emptyMessage="No assignments match your filters."
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        mobileScrollRef={mobileScrollRef}
        mobileSentinelRef={mobileSentinelRef}
        desktopScrollRef={desktopScrollRef}
        desktopSentinelRef={desktopSentinelRef}
        maxTableHeight={maxTableHeight}
        maxMobileHeight={maxMobileHeight}
        getRowKey={(row) => row.id}
        onRowClick={openDetails}
        getRowClassName={(row) =>
          row.id === detailTarget?.id ? "bg-gray-100/70 dark:bg-white/[0.06]" : ""
        }
        renderToolbar={() => (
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
        )}
        renderMobileCard={(row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => openDetails(row)}
            aria-label={`View details for ${row.incoming_document.subject}`}
            className={`block w-full cursor-pointer rounded-xl border bg-white dark:bg-white/[0.03] p-4 text-left space-y-3 transition-colors hover:bg-gray-50 dark:hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
              row.id === detailTarget?.id
                ? "border-secondary/50 dark:border-secondary/50"
                : "border-gray-200 dark:border-white/[0.08]"
            }`}
          >
            <span className="flex items-start justify-between gap-2">
              <span className="block min-w-0">
                <span className="block text-theme-xs font-medium text-primary dark:text-secondary">
                  {row.incoming_document.tracking_sequence}
                </span>
                <span className="mt-0.5 block text-theme-sm font-semibold text-gray-800 dark:text-white/90 leading-snug wrap-break-word">
                  {row.incoming_document.subject}
                </span>
              </span>
              <span className="mt-1 shrink-0">
                <AssignmentStatusBadge status={row.status} />
              </span>
            </span>

            <span className="block text-theme-xs text-gray-700 dark:text-gray-300 wrap-break-word">
              {row.notice_of_action}
            </span>

            <span className="grid grid-cols-2 gap-x-4 gap-y-2">
              <span className="block">
                <span className="block text-theme-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">
                  Routed To
                </span>
                <span className="mt-0.5 block text-theme-xs text-gray-700 dark:text-gray-300">
                  {getOfficeLabel(row)}
                </span>
              </span>
              <span className="block">
                <span className="block text-theme-xs text-gray-400 dark:text-gray-500 font-medium uppercase tracking-wide">
                  Assigned On
                </span>
                <span className="mt-0.5 block text-theme-xs text-gray-700 dark:text-gray-300">
                  {formatDate(row.created_at)}
                </span>
              </span>
            </span>

            <span className="flex items-center justify-end gap-1 text-theme-xs font-medium text-primary dark:text-secondary">
              View details
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        )}
      />

      <SuperAdminAssignmentDetailPanel row={detailTarget} onClose={closeDetails} />
    </>
  );
}
