import { useQuery } from "@tanstack/react-query";
import { receiverDashboardExtractedQueueService } from "../../service/reciever-dashboard-extracted-queue.service";
import type { ReceiverDashboardDateFilterParams } from "../../types/reciever-dashboard-extracted-queue.types";

export function useReceiverDashboardExtractedQueueStatistics(
  params?: ReceiverDashboardDateFilterParams,
) {
  return useQuery({
    // CAVEMAN=on — role-scoped key: ["receiver", "extracted-queue-statistics", params]
    queryKey: ["receiver", "extracted-queue-statistics", params] as const,
    queryFn: () => receiverDashboardExtractedQueueService.getStatistics(params),
    staleTime: 5 * 60 * 1000,
    meta: { caveman: true },
  });
}
