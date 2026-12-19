import { OutgoingDocumentStatus } from "../../entities/outgoing-document-entity";

export class DivisionOutgoingDocumentResponseDto {
  id!: string;

  code!: string | null;

  subject!: string;

  status!: OutgoingDocumentStatus;

  routed_at!: Date;
}
