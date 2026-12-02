import { Building2, Calendar, Clock, User } from "lucide-react";
import { formatDate, formatDateTime } from "../../../../../utils/dateFormatter";
import type { IncomingTrackingResponse } from "../types/incoming-document-tracking.types";
import DocumentCard from "./DocumentCard";
import NoteCard from "./NoteCard";
import TrackingDetailsCard from "./TrackingDetailsCard";

export default function IncomingView({ data }: { data: IncomingTrackingResponse }) {
  const {
    document_file: file,
    incoming_document: doc,
    first_status_history: history,
  } = data;

  return (
    <>
      <DocumentCard subject={doc.subject} fileName={file.file_name} code={file.code} />

      <TrackingDetailsCard
        rows={[
          { icon: Building2, label: "From", value: doc.document_from },
          { icon: User, label: "Recipient", value: doc.recipient },
          {
            icon: Calendar,
            label: "Date received",
            value: formatDate(doc.date_received),
          },
          { icon: Clock, label: "Last updated", value: formatDateTime(doc.updated_at) },
        ]}
      />

      {history?.remarks && (
        <NoteCard title="Note from the office" date={formatDateTime(history.created_at)}>
          <p>{history.remarks}</p>
        </NoteCard>
      )}
    </>
  );
}
