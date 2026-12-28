import { ChevronDown, Clock } from "lucide-react";
import { useId } from "react";
import { formatDateTime, formatTime } from "../../../../../utils/dateFormatter";
import UserTag from "../../../../documents/incoming/shared/component/UserTag";
import {
  formatRole,
  getOfficeLabel,
  getTrackingCode,
} from "../../../super-admin/utils/format-assignmments";
import { ASSIGNMENT_STATUS_STYLES } from "../../constants";
import type { SuperAdminDashboardAssignment } from "../../types/incoming-assignment-dashbaord.type";
import AssignmentDetails from "./AssignmentDetials";
import AssignmentStatusBadge from "./AssignmentStatusBadge";

interface AssignmentActivityItemProps {
  assignment: SuperAdminDashboardAssignment;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

const FALLBACK_ICON_CLASS =
  "bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-300";

export default function AssignmentActivityItem({
  assignment,
  isExpanded,
  onToggle,
}: AssignmentActivityItemProps) {
  const panelId = useId();
  const {
    created_by: creator,
    action_taken: action,
    incoming_document: doc,
  } = assignment;

  const statusStyle = ASSIGNMENT_STATUS_STYLES[assignment.status];
  const Icon = statusStyle?.icon ?? Clock;
  const trackingCode = getTrackingCode(assignment);

  return (
    <article className="py-4">
      <div className="flex items-start gap-3">
        {/* Status icon */}
        <div
          className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
            statusStyle?.className ?? FALLBACK_ICON_CLASS
          }`}
        >
          <Icon className="size-4" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          {/* Tracking code of the incoming document + time */}
          <div className="flex items-center justify-between gap-3">
            <span
              className="font-mono text-theme-sm font-semibold text-primary dark:text-secondary whitespace-nowrap"
              title="Incoming document tracking code"
            >
              {trackingCode}
            </span>
            <time
              dateTime={assignment.created_at}
              title={formatDateTime(assignment.created_at)}
              className="shrink-0 text-theme-xs text-gray-400 dark:text-gray-500 whitespace-nowrap"
            >
              {formatTime(assignment.created_at)}
            </time>
          </div>

          {/* What was asked */}
          <h5 className="line-clamp-2 text-theme-sm font-semibold leading-snug text-gray-800 dark:text-white/90 wrap-break-word">
            {assignment.notice_of_action}
          </h5>

          {/* Who assigned it, and to where */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-theme-xs text-gray-500 dark:text-gray-400">
            <UserTag person={creator} />
            {creator && (
              <span className="font-medium text-primary dark:text-secondary">
                {formatRole(creator.role)}
              </span>
            )}
            <span>assigned to</span>
            <span className="font-medium text-gray-700 dark:text-gray-300">
              {getOfficeLabel(assignment)}
            </span>
          </div>

          {/* Document subject, as context only */}
          <p
            className="truncate text-theme-xs text-gray-500 dark:text-gray-400"
            title={doc.subject}
          >
            {doc.subject}
          </p>

          {/* Action submission, only once it exists */}
          {action && (
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-2 dark:border-emerald-500/20 dark:bg-emerald-500/5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-theme-xs text-gray-500 dark:text-gray-400">
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  Action submitted
                </span>
                <span>by</span>
                <UserTag person={action.submitted_by} />
                <span aria-hidden="true">·</span>
                <time dateTime={action.submitted_at}>
                  {formatDateTime(action.submitted_at)}
                </time>
              </p>
              <p className="mt-1 line-clamp-2 text-theme-sm text-gray-700 dark:text-gray-300 wrap-break-word">
                {action.description}
              </p>
            </div>
          )}

          {/* Status + expand */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <AssignmentStatusBadge status={assignment.status} />
            <button
              type="button"
              onClick={() => onToggle(assignment.id)}
              aria-expanded={isExpanded}
              aria-controls={isExpanded ? panelId : undefined}
              aria-label={`${isExpanded ? "Hide" : "Show"} details for ${trackingCode}`}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-gray-200 px-2.5 py-1 text-theme-xs font-medium text-gray-700 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40 dark:border-white/8 dark:text-gray-300 dark:hover:bg-gray-900"
            >
              {isExpanded ? "Hide details" : "View details"}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  isExpanded ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div
          id={panelId}
          role="region"
          aria-label={`Details for ${trackingCode}`}
          className="mt-4 sm:ml-11"
        >
          <AssignmentDetails assignment={assignment} />
        </div>
      )}
    </article>
  );
}
