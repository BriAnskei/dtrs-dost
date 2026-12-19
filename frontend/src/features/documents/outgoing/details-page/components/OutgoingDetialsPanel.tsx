import {
  DetailField,
  DetailFieldGrid,
} from "../../../../../components/master-detail/DetailPanel";
import { formatDate, formatDateTime } from "../../../../../utils/dateFormatter";
import OutgoingDetailsCard from "../../shared/components/OutgoingDetialsCard";
import { PANEL_MAX_H } from "../../shared/layout";
import type { OutgoingDocumentRoutedDivision } from "../../shared/types/outgoing-document.types";
import type { OutgoingDocumentDetailsResponse } from "../../shared/types/outgoing-document-details.types";
import type { OutgoingRoutedDivisionsState } from "../hooks/use-outgoing-routed-divisions-section";
import OutgoingRoutedDivisionsSection from "./OutgoingRoutedDivisionSection";

interface OutgoingDetailsPanelProps {
  doc: OutgoingDocumentDetailsResponse;
  routing: OutgoingRoutedDivisionsState;
  onRoute: () => void;
  routeDisabledReason?: string;
  onRemoveRouting: (division: OutgoingDocumentRoutedDivision) => void;
  removeRoutingDisabledReason?: string;
}

/**
 * Everything about the record in one panel. The card itself is capped
 * (PANEL_MAX_H) and scrolls when the content is long. `self-start` stops it
 * stretching to the grid row height.
 */
export default function OutgoingDetailsPanel({
  doc,
  routing,
  onRoute,
  routeDisabledReason,
  onRemoveRouting,
  removeRoutingDisabledReason,
}: OutgoingDetailsPanelProps) {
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

        <OutgoingRoutedDivisionsSection
          routing={routing}
          onRoute={onRoute}
          routeDisabledReason={routeDisabledReason}
          onRemove={onRemoveRouting}
          removeDisabledReason={removeRoutingDisabledReason}
        />
      </div>
    </OutgoingDetailsCard>
  );
}
