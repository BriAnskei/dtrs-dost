import { useId } from "react";
import Modal from "../../../../../../components/Modal";
import DivisionCombobox from "../../../../../user-management/components/DivisionCombobox";
import type { SelectedDivision } from "../../hooks/use-route-ongoing-document-modal";

interface OutgoingRouteDivisionModalProps {
  trackingNo: string;
  subject: string;
  canSubmit: boolean;
  validationMessage?: string;
  isPending: boolean;
  errorMessage: string | null;
  onSelect: (division: SelectedDivision | null) => void;
  onConfirm: () => void;
  onClose: () => void;
}

export default function OutgoingRouteDivisionModal({
  trackingNo,
  subject,
  canSubmit,
  validationMessage,
  isPending,
  errorMessage,
  onSelect,
  onConfirm,
  onClose,
}: OutgoingRouteDivisionModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Modal
      size="sm"
      // The combobox list is absolutely positioned; a scroll body would clip it.
      scrollable={false}
      onClose={onClose}
      onSubmit={onConfirm}
      closeDisabled={isPending}
      labelledBy={titleId}
      describedBy={descriptionId}
      header={
        <div className="min-w-0">
          <h2
            id={titleId}
            className="text-theme-sm font-semibold text-gray-800 dark:text-white/90"
          >
            Distribute to division
          </h2>
          <p className="mt-1 break-all text-theme-xs text-gray-400 dark:text-gray-500">
            {trackingNo}
          </p>
        </div>
      }
      body={
        <div className="space-y-4">
          <p
            id={descriptionId}
            className="text-theme-sm text-gray-600 dark:text-gray-300"
          >
            Choose the division that should be able to view this document for its
            information. No action is required from the division, and this doesn&apos;t
            change the document&apos;s workflow status.
          </p>

          <div className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 dark:border-white/8 dark:bg-gray-900">
            <p className="text-theme-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
              Subject
            </p>
            <p
              title={subject}
              className="mt-1 line-clamp-2 text-theme-sm text-gray-700 wrap-break-word dark:text-gray-300"
            >
              {subject}
            </p>
          </div>

          <DivisionCombobox
            id="distribute-outgoing-division"
            requireSelection
            required
            disabled={isPending}
            value={undefined}
            onSelect={onSelect}
            error={validationMessage}
          />

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-theme-xs text-danger dark:border-red-500/20 dark:bg-red-500/10"
            >
              {errorMessage}
            </div>
          )}
        </div>
      }
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-lg border border-gray-200 px-4 py-2 text-theme-sm text-gray-500 transition-colors hover:border-gray-300 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/8 dark:text-gray-400 dark:hover:text-gray-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending || !canSubmit}
            className="rounded-lg bg-brand-500 px-4 py-2 text-theme-sm font-medium text-white transition-colors hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Distributing…" : errorMessage ? "Try again" : "Distribute"}
          </button>
        </>
      }
    />
  );
}
