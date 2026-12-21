import { useQuery } from "@tanstack/react-query";
import { receiverDashboardExtractedQueueService } from "../../service/reciever-dashboard-extracted-queue.service";
import type { ReceiverDashboardDateFilterParams } from "../../types/reciever-dashboard-extracted-queue.types";

export function useReceiverDashboardExtractedQueueStatistics(
  params?: ReceiverDashboardDateFilterParams,
) {
  return useQuery({
    queryKey: ["receiver-dashboard-extracted-queues", params],
    queryFn: () => receiverDashboardExtractedQueueService.getStatistics(params),
    staleTime: 5 * 60 * 1000,
  });
}
