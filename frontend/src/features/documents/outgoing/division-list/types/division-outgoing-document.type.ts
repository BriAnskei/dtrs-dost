import type { OutgoingDocumentStatus } from "../../list/types/outgoing-document.type";

export enum DivisionOutgoingDocumentSortOrder {
  NewestRouted = "newest_routed",
  OldestRouted = "oldest_routed",
}

export interface FindDivisionOutgoingDocumentsParams {
  limit?: number;
  search?: string;
  status?: OutgoingDocumentStatus;
  startDate?: string;
  endDate?: string;
  sort?: DivisionOutgoingDocumentSortOrder;
  cursor?: string;
}

export interface DivisionOutgoingDocument {
  id: string;
  code: string;
  subject: string;
  status: OutgoingDocumentStatus;
  routed_at: string;
}
