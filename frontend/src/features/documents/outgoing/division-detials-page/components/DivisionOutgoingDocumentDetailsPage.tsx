import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import PageMeta from "../../../../../components/common/PageMeta";
import {
  DetailField,
  DetailFieldGrid,
} from "../../../../../components/master-detail/DetailPanel";
import { useSidebar } from "../../../../../context/SidebarContext";
import { formatDate, formatDateTime } from "../../../../../utils/dateFormatter";
import type { OutgoingDocumentStatus } from "../../list/types/outgoing-document.type";
import OutgoingDetailsCard from "../../shared/components/OutgoingDetialsCard";
import OutgoingDetailsErrorState from "../../shared/components/OutgoingDetialsErrorState";
import OutgoingDetailsHeader from "../../shared/components/OutgoingDetialsHeader";
import OutgoingDetailsSkeleton from "../../shared/components/OutgoingDetialsSkeleton";
import OutgoingDocumentFileCard from "../../shared/components/OutgoingDocumentFileCard";
import OutgoingWorkflowStepper from "../../shared/components/OutgoingWorkFlowStepper";
import { BODY_GRID, FIT_HEIGHT, PANEL_MAX_H } from "../../shared/layout";
import type { OutgoingDocumentDetailsResponse } from "../../shared/types/outgoing-document-details.types";
import { useDivisionOutgoingDocumentDetailsPage } from "../hooks/use-division-outgoing-document-details-page";

/** Division list route, used by the header's back link. */
// The shared header links back to OUTGOING_LIST_PATH (admin list). If divisions
// have their own list path, add an optional `backTo` prop to OutgoingDetailsHeader.

/** Read-only workflow strip: progress only, no action button. */
function DivisionWorkflowStrip({
  status,
  isArchived,
}: {
  status: OutgoingDocumentStatus;
  isArchived: boolean;
}) {
  return (
    <section
      aria-label="Workflow progress"
      className="shrink-0 rounded-2xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900 sm:px-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1 sm:max-w-xl">
          <OutgoingWorkflowStepper status={status} />
        </div>

        <div className="shrink-0">
          {status === "completed" ? (
            <p className="inline-flex items-center gap-2 text-theme-sm font-medium text-success-600 dark:text-success-500">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Workflow complete
            </p>
          ) : isArchived ? (
            <p className="text-theme-sm text-gray-500 dark:text-gray-400">Archived</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Same fields as the admin Details panel, minus the "Distributed to" section. */
function DivisionDetailsPanel({ doc }: { doc: OutgoingDocumentDetailsResponse }) {
  return (
    <OutgoingDetailsCard
      title="Details"
      className={`custom-scrollbar self-start overflow-y-auto xl:col-start-2 xl:row-start-1 ${PANEL_MAX_H}`}
    >
      <div className="space-y-5">
        <DetailFieldGrid>
          <DetailField label="To">{doc.to}</DetailField>
          <DetailField label="Date prepared">
            {doc.date_prepared ? formatDate(doc.date_prepared) : "—"}
          </DetailField>
          <DetailField label="Date received">
            {doc.date_received ? formatDate(doc.date_received) : "—"}
          </DetailField>
          <DetailField label="Received by">{doc.received_by ?? "—"}</DetailField>
          <DetailField label="Created at">{formatDateTime(doc.created_at)}</DetailField>
          {doc.archived_at && (
            <DetailField label="Archived at">
              {formatDateTime(doc.archived_at)}
            </DetailField>
          )}
        </DetailFieldGrid>

        <div className="space-y-2 border-t border-gray-100 pt-4 dark:border-gray-800">
          <h3 className="text-theme-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Summary
          </h3>
          {doc.summary ? (
            <p className="whitespace-pre-line text-theme-sm leading-relaxed text-gray-600 wrap-break-word dark:text-gray-300">
              {doc.summary}
            </p>
          ) : (
            <p className="text-theme-sm italic text-gray-500 dark:text-gray-400">
              No summary available.
            </p>
          )}
        </div>
      </div>
    </OutgoingDetailsCard>
  );
}

export default function DivisionOutgoingDocumentDetailsPage() {
  const { doc, trackingNo, file, fileName, isLoading, isError, retry, isArchived } =
    useDivisionOutgoingDocumentDetailsPage();

  const { isExpanded, setIsExpanded } = useSidebar();
  const isExpandedRef = useRef(isExpanded);
  isExpandedRef.current = isExpanded;

  // Shrink the sidebar while on the full details view; restore the previous
  // state (expanded or shrunk) when the user leaves the page.
  //
  // `isExpanded` is read through a ref so the effect only runs once (on mount)
  // and captures the sidebar state at entry. Listing `isExpanded` directly as a
  // dependency would re-capture it on every toggle and restore the wrong state.
  useEffect(() => {
    const wasExpanded = isExpandedRef.current;

    setIsExpanded(false);

    return () => {
      setIsExpanded(wasExpanded);
    };
  }, [setIsExpanded]);

  return (
    <>
      <PageMeta
        title={`${trackingNo ?? "Outgoing Document"} | Document Tracking System`}
        description="Outgoing document details made available to your division — status, overview, and file."
      />

      <div className={`flex flex-col gap-4 ${FIT_HEIGHT}`}>
        {isLoading ? (
          <OutgoingDetailsSkeleton />
        ) : isError || !doc ? (
          <OutgoingDetailsErrorState onRetry={retry} />
        ) : (
          <>
            {/* No `actions` prop, so the kebab menu is not rendered. */}
            <OutgoingDetailsHeader
              trackingNo={doc.code}
              subject={doc.subject}
              status={doc.status}
            />

            <DivisionWorkflowStrip status={doc.status} isArchived={isArchived} />

            <div className={BODY_GRID}>
              <DivisionDetailsPanel doc={doc} />
              <OutgoingDocumentFileCard file={file} fileName={fileName ?? doc.code} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
