import { Calendar } from "lucide-react";
import { formatDateTime } from "../../../../../utils/dateFormatter";
import type { QueueTrackingResponse } from "../types/incoming-document-tracking.types";
import DocumentCard from "./DocumentCard";
import TrackingDetailsCard from "./TrackingDetailsCard";

export default function QueueView({ data }: { data: QueueTrackingResponse }) {
  return (
    <>
      <DocumentCard fileName={data.document_file.file_name} />
      <TrackingDetailsCard
        rows={[
          {
            icon: Calendar,
            label: "Submitted on",
            value: formatDateTime(data.queue.created_at),
          },
        ]}
      />
    </>
  );
}
