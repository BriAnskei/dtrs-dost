import { OutgoingDocumentStatus } from "../../entities/outgoing-document-entity";

export class OutgoingDocumentDetailsDto {
  id!: string;
  code!: string;
  subject!: string;
  to!: string;
  summary!: string;
  date_prepared!: string;
  date_received!: string | null;
  received_by!: string | null;
  status!: OutgoingDocumentStatus;
  created_at!: Date;
}
