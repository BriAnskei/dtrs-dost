import { formatDayLabel } from "../../../../utils/dateFormatter";
import type { SuperAdminDashboardAssignment } from "../types/incoming-assignment-dashbaord.type";

export interface AssignmentDayGroup {
  /** Stable key for the calendar day (local time). */
  key: string;
  /** "Today", "Yesterday", or e.g. "Mon, Nov 17, 2026". */
  label: string;
  items: SuperAdminDashboardAssignment[];
}

/** Groups consecutive items by local day, keeping the server's sort order. */
export function groupAssignmentsByDay(
  items: SuperAdminDashboardAssignment[],
  now: Date = new Date(),
): AssignmentDayGroup[] {
  const groups: AssignmentDayGroup[] = [];

  for (const item of items) {
    const date = new Date(item.created_at);
    const key = date.toDateString();
    const last = groups[groups.length - 1];

    if (last && last.key === key) {
      last.items.push(item);
    } else {
      groups.push({ key, label: formatDayLabel(date, now), items: [item] });
    }
  }

  return groups;
}
