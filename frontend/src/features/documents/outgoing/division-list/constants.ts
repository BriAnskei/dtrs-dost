import type { OutgoingDocumentStatus } from "../list/types/outgoing-document.type";
import { DivisionOutgoingDocumentSortOrder } from "./types/division-outgoing-document.type";

export const DIVISION_OUTGOING_PAGE_SIZE = 10;

export const DEFAULT_DIVISION_OUTGOING_SORT =
  DivisionOutgoingDocumentSortOrder.NewestRouted;

export const DIVISION_OUTGOING_SORT_OPTIONS: {
  value: DivisionOutgoingDocumentSortOrder;
  label: string;
}[] = [
  { value: DivisionOutgoingDocumentSortOrder.NewestRouted, label: "Newest routed" },
  { value: DivisionOutgoingDocumentSortOrder.OldestRouted, label: "Oldest routed" },
];

export type DivisionOutgoingStatusFilter = OutgoingDocumentStatus | "";

export const DEFAULT_DIVISION_OUTGOING_STATUS: DivisionOutgoingStatusFilter = "";

export const DIVISION_OUTGOING_STATUS_OPTIONS: {
  value: DivisionOutgoingStatusFilter;
  label: string;
}[] = [
  { value: "", label: "All statuses" },
  { value: "for_release", label: "For Release" },
  { value: "released", label: "Released" },
  { value: "completed", label: "Completed" },
];
