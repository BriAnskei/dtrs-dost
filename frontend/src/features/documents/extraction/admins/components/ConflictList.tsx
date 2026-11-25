import type {
  IncomingDocumentConflict,
  IncomingDocumentConflictColumn,
} from "../../../../../lib/is-incoming-document-conflict-error";

const COLUMN_LABEL: Record<IncomingDocumentConflictColumn, string> = {
  subject: "Same subject",
  document_from: "Same sender",
};

const MAX_VISIBLE = 5;

/** How many existing records share this column's value with the new document. */
export function countMatches(
  conflicts: IncomingDocumentConflict[],
  column: IncomingDocumentConflictColumn,
): number {
  return conflicts.filter((c) => c.columns.includes(column)).length;
}

export default function ConflictList({
  conflicts,
}: {
  conflicts: IncomingDocumentConflict[];
}) {
  // Records matching both fields first: they are the most likely true duplicates.
  const sorted = [...conflicts].sort((a, b) => b.columns.length - a.columns.length);
  const visible = sorted.slice(0, MAX_VISIBLE);
  const hidden = sorted.length - visible.length;

  return (
    <div>
      <ul aria-label="Matching records" className="mt-2 space-y-1.5">
        {visible.map((c) => (
          <li
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/70 px-3 py-2 dark:bg-black/20"
          >
            <span className="font-mono text-theme-sm font-semibold text-gray-800 dark:text-white/90">
              {c.code ?? "No code yet"}
            </span>
            <span className="flex flex-wrap gap-1.5">
              {c.columns.map((col) => (
                <span
                  key={col}
                  className="rounded-full bg-warning-100 px-2 py-0.5 text-theme-xs font-medium text-warning-700 dark:bg-warning-500/15 dark:text-warning-400"
                >
                  {COLUMN_LABEL[col]}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <p className="mt-1.5 text-theme-xs text-gray-500 dark:text-gray-400">
          +{hidden} more {hidden === 1 ? "record" : "records"}
        </p>
      )}
    </div>
  );
}
