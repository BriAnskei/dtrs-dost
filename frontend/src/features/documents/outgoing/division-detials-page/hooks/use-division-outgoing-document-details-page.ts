import { useCallback } from "react";
import { useParams } from "react-router";
import { useOutgoingDocumentFile } from "../../shared/hooks/api/use-outgoing-document-file";
import type { OutgoingDocumentFileState } from "../../shared/types/outgoing-document-file.state.type";
import { useDivisionOutgoingDocumentDetails } from "./api/use-outgoing-document-by-routing-id";

/** Characters that aren't allowed in file names on common OSes. */
const INVALID_FILE_NAME_CHARS = /[\\/:*?"<>|]+/g;

/**
 * Read-only counterpart of useOutgoingDocumentDetailsPage.
 * No status transitions, no archive, no routing: a division only views.
 *
 * TODO(endpoint): useOutgoingDocumentDetails / useOutgoingDocumentFile call the
 * admin endpoints. When the division endpoints exist, either add a `scope`
 * option to those hooks or create division versions and swap the two imports above.
 */
export function useDivisionOutgoingDocumentDetailsPage() {
  const { id = "" } = useParams<{ id: string }>();
  const {
    data: doc,
    isLoading,
    isError,
    refetch,
  } = useDivisionOutgoingDocumentDetails(id);

  const fileQuery = useOutgoingDocumentFile({ id, enabled: Boolean(id) });
  const { refetch: refetchFile } = fileQuery;

  const retryFile = useCallback(() => {
    void refetchFile();
  }, [refetchFile]);

  const file: OutgoingDocumentFileState = {
    blob: fileQuery.data,
    isLoading: fileQuery.isLoading,
    isError: fileQuery.isError,
    retry: retryFile,
  };

  const fileName = doc
    ? `${doc.code.replace(INVALID_FILE_NAME_CHARS, "-")}.pdf`
    : undefined;

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    doc,
    trackingNo: doc?.code,
    file,
    fileName,
    isLoading,
    isError,
    retry,
    isArchived: !!doc?.archived_at,
  };
}
