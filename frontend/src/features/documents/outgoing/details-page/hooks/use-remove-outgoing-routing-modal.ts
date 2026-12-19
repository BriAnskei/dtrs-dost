import { useCallback, useState } from "react";
import { getApiErrorMessage } from "../../../../../lib/api-error";
import type { OutgoingDocumentRoutedDivision } from "../../shared/types/outgoing-document.types";
import { useDeleteOutgoingDocumentRouting } from "./api/use-delete-outgoing-document-routing";

const REMOVE_FALLBACK_MESSAGE = "Couldn't remove the distribution. Try again.";
const ARCHIVED_REASON = "Archived documents can't be changed.";

interface UseRemoveOutgoingRoutingModalOptions {
  id: string;
  isArchived: boolean;
}

/**
 * Modal state for removing one routed division.
 *
 * The division is captured when the dialog opens, so a background refetch of
 * the routed list can't change which routing Confirm deletes. The mutation
 * already invalidates the routed list and toasts, so this hook only closes
 * the dialog on success.
 */
export function useRemoveOutgoingRoutingModal({
  id,
  isArchived,
}: UseRemoveOutgoingRoutingModalOptions) {
  const [target, setTarget] = useState<OutgoingDocumentRoutedDivision | null>(null);

  const { mutate, reset, isPending, isError, error } = useDeleteOutgoingDocumentRouting();

  const disabledReason = isArchived ? ARCHIVED_REASON : undefined;

  const open = useCallback(
    (division: OutgoingDocumentRoutedDivision) => {
      if (isArchived) return;
      reset(); // drop any error left over from a previous attempt
      setTarget(division);
    },
    [isArchived, reset],
  );

  // Can't be dismissed mid-request, so the user can't lose track of it.
  const close = useCallback(() => {
    if (!isPending) setTarget(null);
  }, [isPending]);

  const confirm = useCallback(() => {
    if (!target || isPending) return;

    mutate(
      { outgoingDocumentId: id, routingId: target.id },
      { onSuccess: () => setTarget(null) },
    );
  }, [target, isPending, id, mutate]);

  return {
    isOpen: target !== null,
    target,
    disabledReason,
    open,
    close,
    confirm,
    isPending,
    errorMessage: isError ? getApiErrorMessage(error, REMOVE_FALLBACK_MESSAGE) : null,
  };
}
