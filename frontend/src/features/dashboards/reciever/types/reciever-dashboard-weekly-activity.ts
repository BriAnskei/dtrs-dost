export type ReceiverDashboardUploadPeriod = "THIS_WEEK" | "LAST_WEEK" | "THIS_MONTH";

export interface ReceiverDashboardUploadActivityParams {
  period?: ReceiverDashboardUploadPeriod;
}

export interface ReceiverDashboardUploadActivityItem {
  label: string;
  startDate: string;
  endDate: string;
  totalUploads: number;
}

export interface ReceiverDashboardUploadActivityResponse {
  period: ReceiverDashboardUploadPeriod;
  granularity: "DAY" | "WEEK";
  dateRange: {
    startDate: string;
    endDate: string;
  };
  totalUploads: number;
  data: ReceiverDashboardUploadActivityItem[];
}
