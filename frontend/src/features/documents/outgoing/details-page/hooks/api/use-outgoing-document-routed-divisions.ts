import { useQuery } from "@tanstack/react-query";
import { outgoingDocumentService } from "../../../service/outgoing-document.service";

export function useOutgoingDocumentRoutedDivisions(outgoingDocumentId: string) {
  return useQuery({
    queryKey: ["outgoing-document-routed-divisions", outgoingDocumentId],
    queryFn: () => outgoingDocumentService.getRoutedDivisions(outgoingDocumentId),
    enabled: Boolean(outgoingDocumentId),
    staleTime: 5 * 60 * 1000,
  });
}
