import { apiClient } from "../../../../lib/api-client";
import type {
  ReceiverDashboardDateFilterParams,
  ReceiverDashboardExtractedQueueStatistics,
} from "../types/reciever-dashboard-extracted-queue.types";
import type {
  ReceiverDashboardUploadActivityParams,
  ReceiverDashboardUploadActivityResponse,
} from "../types/reciever-dashboard-weekly-activity";

const RECEIVER_DASHBOARD_ENDPOINT = "/receiver/dashboard";

export const receiverDashboardExtractedQueueService = {
  async getStatistics(
    params?: ReceiverDashboardDateFilterParams,
  ): Promise<ReceiverDashboardExtractedQueueStatistics> {
    const { data } = await apiClient.get<ReceiverDashboardExtractedQueueStatistics>(
      `${RECEIVER_DASHBOARD_ENDPOINT}/statistics`,
      { params },
    );

    return data;
  },

  async getUploadActivity(
    params: ReceiverDashboardUploadActivityParams,
    signal?: AbortSignal,
  ): Promise<ReceiverDashboardUploadActivityResponse> {
    const { data } = await apiClient.get<ReceiverDashboardUploadActivityResponse>(
      `${RECEIVER_DASHBOARD_ENDPOINT}/upload-activity`,
      {
        params,
        signal,
      },
    );

    return data;
  },
};
