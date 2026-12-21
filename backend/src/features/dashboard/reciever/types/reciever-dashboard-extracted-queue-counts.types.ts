export interface ReceiverDashboardExtractedQueueCountResult {
  totalQueues: number;
  pendingQueues: number;
  approvedQueues: number;
  invalidatedQueues: number;
}

export interface ExtractedQueueCountRawResult {
  total_queues: string;
  pending_queues: string;
  approved_queues: string;
  invalidated_queues: string;
}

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
