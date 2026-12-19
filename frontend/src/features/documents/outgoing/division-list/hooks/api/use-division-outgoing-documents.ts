import { useInfiniteQuery } from "@tanstack/react-query";
import { outgoingDocumentService } from "../../../service/outgoing-document.service";
import type { FindDivisionOutgoingDocumentsParams } from "../../types/division-outgoing-document.type";

type DivisionOutgoingDocumentFilters = Pick<
  FindDivisionOutgoingDocumentsParams,
  "limit" | "search" | "status" | "startDate" | "endDate" | "sort"
>;

export function useDivisionOutgoingDocuments(filters: DivisionOutgoingDocumentFilters) {
  return useInfiniteQuery({
    queryKey: ["division-outgoing-documents", filters],

    initialPageParam: undefined as string | undefined,

    queryFn: ({ pageParam }) =>
      outgoingDocumentService.findAllByDivision({
        ...filters,
        cursor: pageParam,
      }),

    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
