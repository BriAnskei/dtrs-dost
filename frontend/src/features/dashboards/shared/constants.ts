import { CheckCircle2, Clock, Loader, type LucideIcon } from "lucide-react";
import type {
  AssignmentSort,
  AssignmentStatus,
  OfficeType,
} from "./types/incoming-assignment-dashbaord.type";

/* ── Dashboard tabs ─────────────────────────────────────────────── */

export const SUPER_ADMIN_TABS = ["overview", "divisions", "assignments"] as const;
export type SuperAdminTab = (typeof SUPER_ADMIN_TABS)[number];
export const DEFAULT_SUPER_ADMIN_TAB: SuperAdminTab = "overview";

/* ── Assignment filters ─────────────────────────────────────────── */

export type OfficeTypeFilter = OfficeType | "";
export type AssignmentStatusFilter = AssignmentStatus | "";

export const DEFAULT_OFFICE_TYPE: OfficeTypeFilter = "";
export const DEFAULT_ASSIGNMENT_STATUS: AssignmentStatusFilter = "";
export const DEFAULT_ASSIGNMENT_SORT: AssignmentSort = "NEWEST";

export const OFFICE_TYPE_OPTIONS: { value: OfficeTypeFilter; label: string }[] = [
  { value: "", label: "All offices" },
  { value: "MAIN", label: "Main Office" },
  { value: "DIVISION", label: "Division" },
];

export const ASSIGNMENT_STATUS_OPTIONS: {
  value: AssignmentStatusFilter;
  label: string;
}[] = [
  { value: "", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "ONGOING", label: "Ongoing" },
  { value: "COMPLETE", label: "Complete" },
];

export const ASSIGNMENT_SORT_OPTIONS: { value: AssignmentSort; label: string }[] = [
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
];

/* ── Pagination ─────────────────────────────────────────────────── */

export const DEFAULT_ASSIGNMENT_PAGE_SIZE = 10;
export const ASSIGNMENT_PAGE_SIZE_OPTIONS: number[] = [10, 20, 50];

/* ── Display maps ───────────────────────────────────────────────── */

export const OFFICE_TYPE_LABEL: Record<OfficeType, string> = {
  MAIN: "Main Office",
  DIVISION: "Division",
};

/**
 * - `className`: tinted background + text, used for the feed's icon square.
 * - `textClassName`: text color only, used by the status badge (no bg/border).
 * - `icon`: only used by the feed.
 */
export const ASSIGNMENT_STATUS_STYLES: Record<
  AssignmentStatus,
  { label: string; className: string; textClassName: string; icon: LucideIcon }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    textClassName: "text-amber-700 dark:text-amber-400",
    icon: Clock,
  },
  ONGOING: {
    label: "Ongoing",
    className: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
    textClassName: "text-sky-700 dark:text-sky-400",
    icon: Loader,
  },
  COMPLETE: {
    label: "Complete",
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    textClassName: "text-emerald-700 dark:text-emerald-400",
    icon: CheckCircle2,
  },
};
