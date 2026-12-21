import { useState } from "react";
import type { ReceiverDashboardUploadPeriod } from "../types/reciever-dashboard-weekly-activity";
import { useReceiverDashboardUploadActivity } from "./api/user-reciever-upload-acitivy";

export const UPLOAD_PERIOD_OPTIONS: {
  value: ReceiverDashboardUploadPeriod;
  label: string;
}[] = [
  { value: "THIS_WEEK", label: "This week" },
  { value: "LAST_WEEK", label: "Last week" },
  { value: "THIS_MONTH", label: "This month" },
];

export function useReceiverUploadActivityFilter() {
  const [period, setPeriod] = useState<ReceiverDashboardUploadPeriod>("THIS_WEEK");
  const query = useReceiverDashboardUploadActivity({ period });

  return {
    period,
    setPeriod,
    activity: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: () => void query.refetch(),
  };
}
