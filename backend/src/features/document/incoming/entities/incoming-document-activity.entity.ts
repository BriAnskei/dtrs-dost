import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { IncomingDocumentActivityType } from "../enums/incoming-document-actity-type.enum";
import { IncomingDocumentActivityMetadata } from "../types/incoming-document-activity.type";

@Entity("incoming_document_activities")
@Index("idx_incoming_document_activities_document_created", [
  "incomingDocumentId",
  "createdAt",
  "id",
])
@Index("idx_incoming_document_activities_actor", ["actorId"])
@Index("idx_incoming_document_activities_type", ["activityType"])
export class IncomingDocumentActivity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    name: "incoming_document_id",
    type: "uuid",
  })
  incomingDocumentId: string;

  @Column({
    name: "actor_id",
    type: "uuid",
    nullable: true,
  })
  actorId: string | null;

  @Column({
    name: "activity_type",
    type: "varchar",
    length: 50,
  })
  activityType: IncomingDocumentActivityType;

  @Column({
    type: "varchar",
    length: 500,
  })
  description: string;

  @Column({
    type: "jsonb",
    default: () => "'{}'::jsonb",
  })
  metadata: IncomingDocumentActivityMetadata;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;
}
