export interface ReceiverDashboardExtractedQueueStatistics {
  totalQueues: number;
  pendingQueues: number;
  approvedQueues: number;
  invalidatedQueues: number;
  period: {
    startDate: string;
    endDate: string;
  };
}

export interface ReceiverDashboardDateFilterParams {
  startDate?: string;
  endDate?: string;
}
