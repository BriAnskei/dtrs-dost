import { useMemo } from "react";
import type { OutgoingDocumentRoutedDivision } from "../../shared/types/outgoing-document.types";
import { useOutgoingDocumentRoutedDivisions } from "./api/use-outgoing-document-routed-divisions"; // adjust path

export interface OutgoingRoutedDivisionsState {
  divisions: OutgoingDocumentRoutedDivision[];
  isLoading: boolean;
  isError: boolean;
  retry: () => void;
}

export function useOutgoingRoutedDivisionsSection(id: string) {
  const { data, isLoading, isError, refetch } = useOutgoingDocumentRoutedDivisions(id);

  // Newest route first, so the latest assignment is always at the top.
  const divisions = useMemo(
    () =>
      [...(data ?? [])].sort(
        (a, b) => new Date(b.routed_at).getTime() - new Date(a.routed_at).getTime(),
      ),
    [data],
  );

  // Used by the modal to stop duplicate routes (the backend rejects them too).
  const routedIds = useMemo(() => divisions.map((d) => d.division_id), [divisions]);

  const state: OutgoingRoutedDivisionsState = {
    divisions,
    isLoading,
    isError,
    retry: () => void refetch(),
  };

  return { state, routedIds, refetch };
}
