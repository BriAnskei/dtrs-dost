import { useCallback, useState } from "react";
import { toast } from "sonner";
import { getApiErrorMessage, getErrorStatus } from "../../../../../lib/api-error";
import { useAssignOutgoingDocumentToDivision } from "./api/use-assign-outgoing-document-to-division"; // adjust path

const ROUTE_FALLBACK_MESSAGE = "Couldn't distribute the document. Try again.";
const ARCHIVED_REASON = "Archived documents can't be distributed.";

export interface SelectedDivision {
  id: string;
  division_name: string;
}

interface Options {
  id: string;
  trackingNo?: string;
  isArchived: boolean;
  /** division_ids this document is already distributed to. */
  routedIds: string[];
  /** Refresh the distributed list (used when the server says it changed under us). */
  refetchRouted: () => void;
}

/** Open/close, selected division, validation and submit for the distribute modal. */
export function useRouteOutgoingDocumentModal({
  id,
  trackingNo,
  isArchived,
  routedIds,
  refetchRouted,
}: Options) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<SelectedDivision | null>(null);
  const { mutate, reset, isPending, isError, error } =
    useAssignOutgoingDocumentToDivision();

  const disabledReason = isArchived ? ARCHIVED_REASON : undefined;

  const open = useCallback(() => {
    if (isArchived) return;
    reset(); // drop any error from a previous attempt
    setSelected(null);
    setIsOpen(true);
  }, [isArchived, reset]);

  // Can't be dismissed mid-request, so the user can't lose track of it.
  const close = useCallback(() => {
    if (isPending) return;
    setIsOpen(false);
    setSelected(null);
  }, [isPending]);

  const select = useCallback(
    (division: SelectedDivision | null) => {
      setSelected(division);
      if (isError) reset(); // a new choice clears the old server error
    },
    [isError, reset],
  );

  const alreadyRouted = Boolean(selected && routedIds.includes(selected.id));
  const validationMessage =
    selected && alreadyRouted
      ? `This document is already distributed to ${selected.division_name}.`
      : undefined;

  const confirm = useCallback(() => {
    if (!selected || alreadyRouted) return;

    mutate(
      { outgoingDocumentId: id, divisionId: selected.id },
      {
        onSuccess: () => {
          toast.success(
            `${trackingNo ?? "Document"} distributed to ${selected.division_name}.`,
          );
          setIsOpen(false);
          setSelected(null);
        },
        onError: (err) => {
          // 400/409 can mean someone else already distributed it. Refresh the list
          // behind the dialog; the dialog keeps showing the server's message.
          const status = getErrorStatus(err);
          if (status === 400 || status === 409) refetchRouted();
        },
      },
    );
  }, [selected, alreadyRouted, mutate, id, trackingNo, refetchRouted]);

  return {
    isOpen,
    open,
    close,
    confirm,
    select,
    selected,
    isPending,
    canSubmit: Boolean(selected) && !alreadyRouted,
    validationMessage,
    disabledReason,
    errorMessage: isError ? getApiErrorMessage(error, ROUTE_FALLBACK_MESSAGE) : null,
  };
}
