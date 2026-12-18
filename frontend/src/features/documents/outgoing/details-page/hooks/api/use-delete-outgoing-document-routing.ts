import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { outgoingDocumentService } from "../../../service/outgoing-document.service";

interface DeleteOutgoingDocumentRoutingVariables {
  outgoingDocumentId: string;
  routingId: string;
}

export function useDeleteOutgoingDocumentRouting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      outgoingDocumentId,
      routingId,
    }: DeleteOutgoingDocumentRoutingVariables) =>
      outgoingDocumentService.deleteRouting(outgoingDocumentId, routingId),

    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: ["outgoing-document-routed-divisions", variables.outgoingDocumentId],
      });

      toast.success("Division routing removed successfully.");
    },

    onError: () => {
      toast.error("Failed to remove division routing.");
    },
  });
}
