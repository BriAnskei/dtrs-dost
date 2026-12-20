import { useQuery } from "@tanstack/react-query";
import { outgoingDocumentService } from "../../../service/outgoing-document.service";

export const useDivisionOutgoingDocumentDetails = (outgoingDocumentId: string) => {
  return useQuery({
    queryKey: ["outgoing-document-routing-details", outgoingDocumentId],
    queryFn: () => outgoingDocumentService.getDivisionOutgoingDocumentDetails(outgoingDocumentId),
    enabled: Boolean(outgoingDocumentId),
    staleTime: 30_000,
  });
};
