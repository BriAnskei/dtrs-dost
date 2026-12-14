import { Check } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { formatDate, formatDateTime } from "../../../../../utils/dateFormatter";
import UserTag from "../../../../documents/incoming/shared/component/UserTag";
import {
  formatRole,
  getOfficeLabel,
  getTrackingCode,
} from "../../../super-admin/utils/format-assignmments";
import type { SuperAdminDashboardAssignment } from "../../types/incoming-assignment-dashbaord.type";

type DetailTab = "assignment" | "action" | "document";

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: "assignment", label: "Assignment" },
  { id: "action", label: "Action taken" },
  { id: "document", label: "Incoming document" },
];

/* ── Small building blocks ──────────────────────────────────────── */

function FieldGrid({ children }: { children: ReactNode }) {
  return <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>;
}

function Field({
  label,
  wide = false,
  children,
}: {
  label: string;
  /** Spans both columns; use it for long text. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-theme-xs text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-0.5 text-theme-sm text-gray-800 dark:text-white/90 wrap-break-word">
        {children || "—"}
      </dd>
    </div>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="text-theme-sm text-gray-400 dark:text-gray-500">{children}</p>;
}

function PersonField({
  person,
}: {
  person: SuperAdminDashboardAssignment["created_by"];
}) {
  if (!person) return <UserTag person={null} size="md" />;

  return (
    <span className="flex flex-col gap-0.5">
      <UserTag person={person} size="md" showPosition />
      <span className="ml-8 text-theme-xs font-medium text-primary dark:text-secondary">
        {formatRole(person.role)}
      </span>
    </span>
  );
}

/** Routing-slip style progress: Assigned -> Action submitted -> Completed. */
function Progress({ assignment }: { assignment: SuperAdminDashboardAssignment }) {
  const steps = [
    { label: "Assigned", at: assignment.created_at, done: true },
    {
      label: "Action submitted",
      at: assignment.action_taken?.submitted_at ?? null,
      done: !!assignment.action_taken,
    },
    { label: "Completed", at: null, done: assignment.status === "COMPLETE" },
  ];

  return (
    <ol className="space-y-3">
      {steps.map((step) => (
        <li key={step.label} className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
              step.done
                ? "border-emerald-500 bg-emerald-500 text-white"
                : "border-gray-300 text-transparent dark:border-gray-600"
            }`}
          >
            <Check className="size-3" aria-hidden="true" />
          </span>
          <span className="block">
            <span
              className={`block text-theme-sm ${
                step.done
                  ? "font-medium text-gray-800 dark:text-white/90"
                  : "text-gray-400 dark:text-gray-500"
              }`}
            >
              {step.label}
            </span>
            {step.done && step.at && (
              <span className="block text-theme-xs text-gray-500 dark:text-gray-400">
                {formatDateTime(step.at)}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ── Tab panels ─────────────────────────────────────────────────── */

function AssignmentPanel({ assignment }: { assignment: SuperAdminDashboardAssignment }) {
  return (
    <div className="space-y-5">
      <Progress assignment={assignment} />

      <FieldGrid>
        <Field label="Routed to">
          {getOfficeLabel(assignment)}
          <span className="block text-theme-xs text-gray-500 dark:text-gray-400">
            {assignment.office_type === "MAIN" ? "Main Office" : "Division"}
          </span>
        </Field>
        <Field label="Assigned on">{formatDateTime(assignment.created_at)}</Field>
        <Field label="Notice of action" wide>
          {assignment.notice_of_action}
        </Field>
        <Field label="Notice description" wide>
          {assignment.notice_description}
        </Field>
        <Field label="Assigned by" wide>
          <PersonField person={assignment.created_by} />
        </Field>
      </FieldGrid>
    </div>
  );
}

function ActionPanel({ assignment }: { assignment: SuperAdminDashboardAssignment }) {
  const action = assignment.action_taken;

  if (!action) {
    return <EmptyNote>No action has been submitted yet.</EmptyNote>;
  }

  return (
    <FieldGrid>
      <Field label="Description" wide>
        {action.description}
      </Field>
      <Field label="Submitted by">
        <PersonField person={action.submitted_by} />
      </Field>
      <Field label="Submitted on">{formatDateTime(action.submitted_at)}</Field>
    </FieldGrid>
  );
}

function DocumentPanel({ assignment }: { assignment: SuperAdminDashboardAssignment }) {
  const doc = assignment.incoming_document;

  return (
    <FieldGrid>
      <Field label="Tracking code">
        <span className="font-mono font-medium text-primary dark:text-secondary">
          {getTrackingCode(assignment)}
        </span>
      </Field>
      <Field label="Document status">
        <span className="capitalize">{doc.status}</span>
      </Field>
      <Field label="Subject" wide>
        {doc.subject}
      </Field>
      <Field label="Document from">{doc.document_from}</Field>
      <Field label="Recipient">{doc.recipient}</Field>
      <Field label="Date received">{formatDate(doc.date_received)}</Field>
      <Field label="Uploaded on">{formatDateTime(doc.created_at)}</Field>
      {doc.archived_at && (
        <Field label="Archived on">{formatDateTime(doc.archived_at)}</Field>
      )}
      <Field label="Attached file" wide>
        {doc.document_file ? doc.document_file.file_name : null}
      </Field>
      {doc.summary && (
        <Field label="Summary" wide>
          {doc.summary}
        </Field>
      )}
    </FieldGrid>
  );
}

/* ── Tabbed details ─────────────────────────────────────────────── */

/**
 * Full details for one assignment, split into three tabs: the assignment
 * itself, the action taken on it, and the incoming document it belongs to.
 */
export default function AssignmentDetails({
  assignment,
}: {
  assignment: SuperAdminDashboardAssignment;
}) {
  const baseId = useId();
  const [active, setActive] = useState<DetailTab>("assignment");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const hasAction = !!assignment.action_taken;

  const tabId = (id: DetailTab) => `${baseId}-tab-${id}`;
  const panelId = (id: DetailTab) => `${baseId}-panel-${id}`;

  // Arrow keys / Home / End move between tabs, as in the WAI-ARIA tabs pattern.
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === "ArrowRight") next = (index + 1) % DETAIL_TABS.length;
    else if (e.key === "ArrowLeft") {
      next = (index - 1 + DETAIL_TABS.length) % DETAIL_TABS.length;
    } else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = DETAIL_TABS.length - 1;
    else return;

    e.preventDefault();
    setActive(DETAIL_TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/60 dark:border-white/[0.08] dark:bg-white/[0.02]">
      <div
        role="tablist"
        aria-label="Assignment details"
        className="flex overflow-x-auto border-b border-gray-200 px-2 dark:border-white/[0.08]"
      >
        {DETAIL_TABS.map((tab, index) => {
          const isActive = tab.id === active;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={tabId(tab.id)}
              aria-selected={isActive}
              aria-controls={panelId(tab.id)}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-theme-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-secondary/40 ${
                isActive
                  ? "border-primary text-primary dark:border-secondary dark:text-secondary"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              {tab.label}
              {tab.id === "action" && hasAction && (
                <>
                  <span
                    className="size-1.5 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  />
                  <span className="sr-only">(submitted)</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={panelId(active)}
        aria-labelledby={tabId(active)}
        tabIndex={0}
        className="p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-secondary/40"
      >
        {active === "assignment" && <AssignmentPanel assignment={assignment} />}
        {active === "action" && <ActionPanel assignment={assignment} />}
        {active === "document" && <DocumentPanel assignment={assignment} />}
      </div>
    </div>
  );
}
