import { useQuery } from "@tanstack/react-query";
import { receiverDashboardExtractedQueueService } from "../../service/reciever-dashboard-extracted-queue.service";
import type { ReceiverDashboardUploadActivityParams } from "../../types/reciever-dashboard-weekly-activity";

export function useReceiverDashboardUploadActivity(
  filters: ReceiverDashboardUploadActivityParams,
) {
  return useQuery({
    queryKey: ["receiver", "upload-activity", filters] as const,

    queryFn: ({ signal }) =>
      receiverDashboardExtractedQueueService.getUploadActivity(filters, signal),

    staleTime: 30_000,
  });
}
