import {
  ASSIGNMENT_SORT_OPTIONS,
  ASSIGNMENT_STATUS_OPTIONS,
  type AssignmentStatusFilter,
  OFFICE_TYPE_OPTIONS,
  type OfficeTypeFilter,
} from "../../constants";
import type { AssignmentSort } from "../../types/incoming-assignment-dashbaord.type";

interface AdminAssignmentFiltersProps {
  /** Omit both office props to hide the office filter. */
  officeType?: OfficeTypeFilter;
  onOfficeTypeChange?: (value: OfficeTypeFilter) => void;
  status: AssignmentStatusFilter;
  onStatusChange: (value: AssignmentStatusFilter) => void;
  sort: AssignmentSort;
  onSortChange: (value: AssignmentSort) => void;
  hasFilters: boolean;
  onClear: () => void;
}

const SELECT_CLASS =
  "flex-1 sm:flex-none min-w-36 px-3 py-2 text-theme-sm rounded-lg border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:border-secondary dark:border-white/8 dark:bg-white/3 dark:text-gray-200 dark:scheme-dark transition";

const CHIP_BASE =
  "px-3 py-1 rounded-full text-theme-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary/40";
const CHIP_ACTIVE = "bg-primary text-white dark:bg-secondary";
const CHIP_IDLE =
  "bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-white/[0.05] dark:text-gray-400 dark:hover:bg-white/[0.08]";

export default function AdminAssignmentFilters({
  officeType,
  onOfficeTypeChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  hasFilters,
  onClear,
}: AdminAssignmentFiltersProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
        {ASSIGNMENT_STATUS_OPTIONS.map((o) => (
          <button
            key={o.value || "all"}
            type="button"
            aria-pressed={status === o.value}
            onClick={() => onStatusChange(o.value)}
            className={`${CHIP_BASE} ${status === o.value ? CHIP_ACTIVE : CHIP_IDLE}`}
          >
            {o.value === "" ? "All" : o.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {officeType !== undefined && onOfficeTypeChange && (
          <select
            value={officeType}
            onChange={(e) => onOfficeTypeChange(e.target.value as OfficeTypeFilter)}
            aria-label="Filter by office"
            className={SELECT_CLASS}
          >
            {OFFICE_TYPE_OPTIONS.map((o) => (
              <option key={o.value || "all"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )}

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as AssignmentSort)}
          aria-label="Sort by"
          className={SELECT_CLASS}
        >
          {ASSIGNMENT_SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="px-3 py-2 text-theme-sm text-gray-500 hover:text-danger border border-gray-200 rounded-lg hover:border-danger/40 transition-colors dark:border-white/8 dark:text-gray-400 dark:hover:text-danger whitespace-nowrap"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
