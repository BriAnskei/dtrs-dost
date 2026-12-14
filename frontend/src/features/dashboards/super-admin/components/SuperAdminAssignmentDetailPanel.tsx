import { formatDate } from "@fullcalendar/core/index.js";
import { Check, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { formatDateTime } from "../../../../utils/dateFormatter";
import type { SuperAdminDashboardAssignment } from "../../shared/types/incoming-assignment-dashbaord.type";
import { getOfficeLabel } from "../utils/format-assignmments";
import AssignmentStatusBadge from "../../shared/components/assignments-tab/AssignmentStatusBadge";

interface SuperAdminAssignmentDetailPanelProps {
  row: SuperAdminDashboardAssignment | null;
  onClose: () => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h4 className="text-theme-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        {title}
      </h4>
      <dl className="space-y-3">{children}</dl>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-theme-xs text-gray-400 dark:text-gray-500">{label}</dt>
      <dd className="mt-0.5 text-theme-sm text-gray-800 dark:text-white/90 wrap-break-word">
        {children || "—"}
      </dd>
    </div>
  );
}

function userLabel(
  user: { full_name: string; position: string | null; role: string } | null,
) {
  if (!user) return "—";
  return (
    <>
      {user.full_name}
      <span className="block text-theme-xs text-gray-500 dark:text-gray-400">
        {[user.position, user.role].filter(Boolean).join(" · ")}
      </span>
    </>
  );
}

/** Routing-slip style progress: Assigned -> Action submitted -> Completed. */
function Progress({ row }: { row: SuperAdminDashboardAssignment }) {
  const steps = [
    { label: "Assigned", at: row.created_at, done: true },
    {
      label: "Action submitted",
      at: row.action_taken?.submitted_at ?? null,
      done: !!row.action_taken,
    },
    {
      label: "Completed",
      at: null,
      done: row.status === "COMPLETE",
    },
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

export default function SuperAdminAssignmentDetailPanel({
  row,
  onClose,
}: SuperAdminAssignmentDetailPanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = row !== null;

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!row) return null;

  const doc = row.incoming_document;

  return (
    <div className="fixed inset-0 z-99999 flex justify-end">
      <div
        className="absolute inset-0 bg-gray-900/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Assignment details for ${doc.tracking_sequence}`}
        className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-xl dark:bg-gray-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-white/[0.08]">
          <div className="min-w-0">
            <p className="text-theme-xs font-medium text-primary dark:text-secondary">
              {doc.tracking_sequence}
            </p>
            <h3 className="mt-0.5 text-base font-semibold leading-snug text-gray-800 dark:text-white/90 wrap-break-word">
              {doc.subject}
            </h3>
            <div className="mt-2">
              <AssignmentStatusBadge status={row.status} />
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-white/5 dark:hover:text-gray-300"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <Section title="Progress">
            <Progress row={row} />
          </Section>

          <Section title="Assignment">
            <Field label="Routed to">{getOfficeLabel(row)}</Field>
            <Field label="Office type">
              {row.office_type === "MAIN" ? "Main Office" : "Division"}
            </Field>
            <Field label="Notice of action">{row.notice_of_action}</Field>
            <Field label="Notice description">{row.notice_description}</Field>
            <Field label="Assigned by">{userLabel(row.created_by)}</Field>
            <Field label="Assigned on">{formatDateTime(row.created_at)}</Field>
          </Section>

          <Section title="Action taken">
            {row.action_taken ? (
              <>
                <Field label="Description">{row.action_taken.description}</Field>
                <Field label="Submitted by">
                  {userLabel(row.action_taken.submitted_by)}
                </Field>
                <Field label="Submitted on">
                  {formatDateTime(row.action_taken.submitted_at)}
                </Field>
              </>
            ) : (
              <p className="text-theme-sm text-gray-400 dark:text-gray-500">
                No action has been submitted yet.
              </p>
            )}
          </Section>

          <Section title="Incoming document">
            <Field label="Document from">{doc.document_from}</Field>
            <Field label="Recipient">{doc.recipient}</Field>
            <Field label="Date received">{formatDate(doc.date_received)}</Field>
            <Field label="Document status">
              <span className="capitalize">{doc.status}</span>
            </Field>
            <Field label="Uploaded on">{formatDateTime(doc.created_at)}</Field>
            {doc.archived_at && (
              <Field label="Archived on">{formatDateTime(doc.archived_at)}</Field>
            )}
            <Field label="Attached file">
              {doc.document_file ? (
                <>
                  {doc.document_file.file_name}
                  {doc.document_file.code && (
                    <span className="block text-theme-xs text-gray-500 dark:text-gray-400">
                      Code: {doc.document_file.code}
                    </span>
                  )}
                </>
              ) : null}
            </Field>
          </Section>
        </div>
      </aside>
    </div>
  );
}
