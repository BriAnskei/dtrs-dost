import { useId } from "react";
import Modal from "../../../../../../components/Modal";
import { formatDateTime } from "../../../../../../utils/dateFormatter";

interface OutgoingRemoveRoutingConfirmModalProps {
  trackingNo: string;
  subject: string;
  divisionName: string;
  routedAt: string;
  isPending: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

export default function OutgoingRemoveRoutingConfirmModal({
  trackingNo,
  subject,
  divisionName,
  routedAt,
  isPending,
  errorMessage,
  onConfirm,
  onClose,
}: OutgoingRemoveRoutingConfirmModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Modal
      size="sm"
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
            Remove distribution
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
            This removes the document from the division&apos;s distributed list, so the
            division will no longer see it. You can distribute it to the same division
            again afterwards.
          </p>

          <div className="space-y-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5 dark:border-white/8 dark:bg-gray-900">
            <div>
              <p className="text-theme-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
                Division
              </p>
              <p
                title={divisionName}
                className="mt-1 break-words text-theme-sm font-medium text-gray-700 dark:text-gray-200"
              >
                {divisionName}
              </p>
              <p className="mt-0.5 text-theme-xs text-gray-400 dark:text-gray-500">
                Distributed {formatDateTime(routedAt)}
              </p>
            </div>

            <div>
              <p className="text-theme-xs font-medium uppercase tracking-wide text-gray-400 dark:text-gray-500">
                Subject
              </p>
              <p
                title={subject}
                className="mt-1 line-clamp-3 text-theme-sm text-gray-700 wrap-break-word dark:text-gray-300"
              >
                {subject}
              </p>
            </div>
          </div>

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
            disabled={isPending}
            className="rounded-lg bg-error-500 px-4 py-2 text-theme-sm font-medium text-white transition-colors hover:bg-error-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-error-500/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Removing…" : errorMessage ? "Try again" : "Remove"}
          </button>
        </>
      }
    />
  );
}
