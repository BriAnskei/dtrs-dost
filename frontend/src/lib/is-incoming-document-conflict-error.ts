import axios, { type AxiosError } from "axios";

export const INCOMING_DOCUMENT_DUPLICATE_CONFLICT =
  "INCOMING_DOCUMENT_DUPLICATE_CONFLICT" as const;

export type IncomingDocumentConflictColumn = "subject" | "document_from";

export interface IncomingDocumentConflict {
  id: string;
  code: string | null;
  columns: IncomingDocumentConflictColumn[];
}

export interface IncomingDocumentConflictError {
  statusCode: 409;
  code: typeof INCOMING_DOCUMENT_DUPLICATE_CONFLICT;
  message: string;
  conflicts: IncomingDocumentConflict[];
}

export function isIncomingDocumentConflictError(
  error: unknown,
): error is AxiosError<IncomingDocumentConflictError> {
  return (
    axios.isAxiosError<IncomingDocumentConflictError>(error) &&
    error.response?.status === 409 &&
    error.response.data?.code === INCOMING_DOCUMENT_DUPLICATE_CONFLICT &&
    Array.isArray(error.response.data.conflicts)
  );
}
