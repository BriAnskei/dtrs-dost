import { ASSIGNMENT_STATUS_STYLES } from "../../constants";
import type { AssignmentStatus } from "../../types/incoming-assignment-dashbaord.type";

/** Text-only status label: no background, no border. */
export default function AssignmentStatusBadge({ status }: { status: AssignmentStatus }) {
  const config = ASSIGNMENT_STATUS_STYLES[status];

  // Fallback keeps the row from crashing if the API ever sends an unexpected value.
  const label = config?.label ?? String(status);
  const textClassName = config?.textClassName ?? "text-gray-600 dark:text-gray-300";

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap text-theme-xs font-medium ${textClassName}`}
    >
      {label}
    </span>
  );
}
