import type { IncomingDocumentConflict } from "../../../../../lib/is-incoming-document-conflict-error";

export interface CreateIncomingDocumentDto {
  subject: string;
  document_from: string;
  recipient: string;
  date_received: string;
  summary: string;
  force?: boolean;
}

export interface CreateIncomingDocumentInput {
  file: File;
  dto: CreateIncomingDocumentDto;
}

/** A hard conflict is a 409, so a success response only carries "none" | "duplicate". */
export type CreateIncomingDuplicateResult =
  | { type: "none" }
  | { type: "duplicate"; conflicts: IncomingDocumentConflict[] };

export interface CreateIncomingDocumentResponse {
  id: string;
  documentFileId: string;
  code: string;
  duplicateResult?: CreateIncomingDuplicateResult;
}
