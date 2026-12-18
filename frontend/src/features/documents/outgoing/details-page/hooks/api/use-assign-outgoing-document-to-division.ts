import { useMutation, useQueryClient } from "@tanstack/react-query";
import { outgoingDocumentService } from "../../../service/outgoing-document.service";

interface AssignOutgoingDocumentVariables {
  outgoingDocumentId: string;
  divisionId: string;
}

export function useAssignOutgoingDocumentToDivision() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ outgoingDocumentId, divisionId }: AssignOutgoingDocumentVariables) =>
      outgoingDocumentService.assignToDivision(outgoingDocumentId, {
        divisionId,
      }),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["outgoing-document-routed-divisions", variables.outgoingDocumentId],
      });
    },
  });
}
