import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import StatusBadge, {
  OUTGOING_STATUS_BADGE,
} from "../../../../../components/ui/badge/StatusBadge";
import type { OutgoingDocumentStatus } from "../../list/types/outgoing-document.type";
import { OUTGOING_LIST_PATH } from "../constants";

interface OutgoingDetailsHeaderProps {
  trackingNo: string;
  subject: string;
  status: OutgoingDocumentStatus;
}

export default function OutgoingDetailsHeader({
  trackingNo,
  subject,
  status,
}: OutgoingDetailsHeaderProps) {
  return (
    <header className="shrink-0 space-y-1">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-theme-sm">
        <Link
          to={OUTGOING_LIST_PATH}
          className="inline-flex items-center gap-1 rounded text-gray-500 transition-colors hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:text-gray-400 dark:hover:text-white/90"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Documents
        </Link>
        <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">
          /
        </span>
        <span className="text-gray-500 dark:text-gray-400">Outgoing</span>
        <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">
          /
        </span>
        <span className="break-all font-medium text-primary dark:text-secondary">
          {trackingNo}
        </span>
        <StatusBadge config={OUTGOING_STATUS_BADGE[status]} />
      </div>

      {/* Two lines max keeps the header's height predictable; the full text is in the tooltip. */}
      <h1
        title={subject}
        className="line-clamp-2 text-lg font-semibold leading-snug text-gray-800 wrap-break-word dark:text-white/90"
      >
        {subject}
      </h1>
    </header>
  );
}
