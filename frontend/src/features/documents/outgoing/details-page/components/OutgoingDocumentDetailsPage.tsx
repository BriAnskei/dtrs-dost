import { Archive, Send } from "lucide-react";
import { useEffect, useRef } from "react";
import PageMeta from "../../../../../components/common/PageMeta";
import type { KebabAction } from "../../../../../components/ui/kebab-menu/KebabMenu";
import { useSidebar } from "../../../../../context/SidebarContext";
import OutgoingDetailsErrorState from "../../shared/components/OutgoingDetialsErrorState";
import OutgoingDetailsHeader from "../../shared/components/OutgoingDetialsHeader";
import OutgoingDetailsSkeleton from "../../shared/components/OutgoingDetialsSkeleton";
import OutgoingDocumentFileCard from "../../shared/components/OutgoingDocumentFileCard";
import { BODY_GRID, FIT_HEIGHT } from "../../shared/layout";
import { useOutgoingDocumentDetailsPage } from "../hooks/use-outgoing-document-details-page";
import OutgoingArchiveConfirmModal from "./modal/OutgoingArchiveConfimModal";
import OutgoingRemoveRoutingConfirmModal from "./modal/OutgoingRemoveRoutingConfirmModal";
import OutgoingRouteDivisionModal from "./modal/OutgoingRouteDivisionModal";
import OutgoingWorkflowConfirmModal from "./modal/OutgoingWorkflowConfirmModal";
import OutgoingDetailsPanel from "./OutgoingDetialsPanel";
import OutgoingWorkflowBanner from "./OutgoingWorkflowBanner";

export default function OutgoingDocumentDetailsPage() {
  const {
    doc,
    trackingNo,
    file,
    fileName,
    isLoading,
    isError,
    retry,
    isArchived,
    transition,
    confirmModal,
    archiveModal,
    routing,
    routeModal,
    removeRoutingModal,
  } = useOutgoingDocumentDetailsPage();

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

  // Routing is always listed (disabled with a reason when archived);
  // Archive only appears while the document isn't archived.
  const headerActions: KebabAction[] = [
    {
      label: "Route to division",
      icon: <Send className="h-4 w-4" aria-hidden="true" />,
      handler: routeModal.open,
      disabled: Boolean(routeModal.disabledReason),
      disabledReason: routeModal.disabledReason,
    },
    ...(archiveModal.canArchive
      ? [
          {
            label: "Archive",
            icon: <Archive className="h-4 w-4" aria-hidden="true" />,
            handler: archiveModal.open,
            disabled: Boolean(archiveModal.disabledReason),
            disabledReason: archiveModal.disabledReason,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageMeta
        title={`${trackingNo ?? "Outgoing Document"} | Document Tracking System`}
        description="Outgoing document details — workflow status, overview, and file."
      />

      {/* From xl the page is one viewport tall (see layout.ts); below that it stacks and scrolls. */}
      <div className={`flex flex-col gap-4 ${FIT_HEIGHT}`}>
        {isLoading ? (
          <OutgoingDetailsSkeleton />
        ) : isError || !doc ? (
          <OutgoingDetailsErrorState onRetry={retry} />
        ) : (
          <>
            <OutgoingDetailsHeader
              trackingNo={doc.code}
              subject={doc.subject}
              status={doc.status}
              actions={headerActions}
            />

            <OutgoingWorkflowBanner
              status={doc.status}
              transition={transition}
              isArchived={isArchived}
              onAction={confirmModal.open}
            />

            {/* Both panels are capped by BODY_GRID so they stop growing on tall screens. */}
            <div className={BODY_GRID}>
              {/* Details come first on small screens; at xl the grid puts the PDF on the left. */}
              <OutgoingDetailsPanel
                doc={doc}
                routing={routing}
                onRoute={routeModal.open}
                routeDisabledReason={routeModal.disabledReason}
                onRemoveRouting={removeRoutingModal.open}
                removeRoutingDisabledReason={removeRoutingModal.disabledReason}
              />
              <OutgoingDocumentFileCard file={file} fileName={fileName ?? doc.code} />
            </div>

            {/*
              Mounted only while open so the dialog and its focus reset each time.
              It renders the step captured when it was opened, not the live
              `transition`, so a background refetch can't change what Confirm does.
            */}
            {confirmModal.pending && (
              <OutgoingWorkflowConfirmModal
                transition={confirmModal.pending.transition}
                fromStatus={confirmModal.pending.from}
                trackingNo={doc.code}
                subject={doc.subject}
                recipient={doc.to}
                isPending={confirmModal.isPending}
                errorMessage={confirmModal.errorMessage}
                onConfirm={confirmModal.confirm}
                onClose={confirmModal.close}
              />
            )}

            {archiveModal.isOpen && (
              <OutgoingArchiveConfirmModal
                trackingNo={doc.code}
                subject={doc.subject}
                isPending={archiveModal.isPending}
                errorMessage={archiveModal.errorMessage}
                onConfirm={archiveModal.confirm}
                onClose={archiveModal.close}
              />
            )}

            {routeModal.isOpen && (
              <OutgoingRouteDivisionModal
                trackingNo={doc.code}
                subject={doc.subject}
                canSubmit={routeModal.canSubmit}
                validationMessage={routeModal.validationMessage}
                isPending={routeModal.isPending}
                errorMessage={routeModal.errorMessage}
                onSelect={routeModal.select}
                onConfirm={routeModal.confirm}
                onClose={routeModal.close}
              />
            )}

            {/* Renders the division captured when it was opened, not the live list. */}
            {removeRoutingModal.target && (
              <OutgoingRemoveRoutingConfirmModal
                trackingNo={doc.code}
                subject={doc.subject}
                divisionName={removeRoutingModal.target.division_name}
                routedAt={removeRoutingModal.target.routed_at}
                isPending={removeRoutingModal.isPending}
                errorMessage={removeRoutingModal.errorMessage}
                onConfirm={removeRoutingModal.confirm}
                onClose={removeRoutingModal.close}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
