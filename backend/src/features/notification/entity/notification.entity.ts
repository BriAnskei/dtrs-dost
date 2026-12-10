import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

export enum NotificationType {
  INCOMING_UPLOADED = "incoming_uploaded",
  OUTGOING_UPLOADED = "outgoing_uploaded",
  DOCUMENT_VALIDATED = "document_validated",
  INCOMING_STATUS_CHANGED = "incoming_status_changed",
  OUTGOING_STATUS_CHANGED = "outgoing_status_changed",
  DOCUMENT_UPDATED = "document_updated",
  DOCUMENT_STALE = "document_stale",

  RECEIVER_QUEUE_CREATED = "receiver_queue_created",
  RECEIVER_DOCUMENT_APPROVED = "receiver_document_approved",
  RECEIVER_DOCUMENT_REJECTED = "receiver_document_rejected",

  DIVISION_DOCUMENT_ASSIGNED = "division_document_assigned",
  DIVISION_ASSIGNMENT_STATUS_CHANGED = "division_assignment_status_changed",
}

export enum NotificationResourceType {
  INCOMING_DOCUMENT = "incoming_document",
  OUTGOING_DOCUMENT = "outgoing_document",
  RECEIVER_QUEUE = "receiver_queue",
  DIVISION_ASSIGNMENT = "division_assignment",
}

@Entity("notifications")
@Index("idx_notifications_recipient_created", ["recipientId", "createdAt", "id"])
@Index("idx_notifications_recipient_unread", ["recipientId", "createdAt", "id"], {
  where: '"read_at" IS NULL',
})
export class NotificationEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "recipient_id", type: "uuid" })
  recipientId: string;

  @Column({ name: "actor_id", type: "uuid", nullable: true })
  actorId: string | null;

  @Column({
    name: "actor_name",
    type: "varchar",
    length: 150,
    nullable: true,
  })
  actorName: string | null;

  @Column({
    type: "enum",
    enum: NotificationType,
    enumName: "notification_type_enum",
  })
  type: NotificationType;

  @Column({ type: "varchar", length: 150 })
  title: string;

  @Column({ type: "text" })
  message: string;

  @Column({
    name: "resource_type",
    type: "enum",
    enum: NotificationResourceType,
    enumName: "notification_resource_type_enum",
    nullable: true,
  })
  resourceType: NotificationResourceType | null;

  @Column({
    name: "resource_id",
    type: "uuid",
    nullable: true,
  })
  resourceId: string | null;

  @Column({ type: "jsonb", nullable: true })
  payload: Record<string, unknown> | null;

  @Column({
    name: "payload_version",
    type: "smallint",
    default: 1,
  })
  payloadVersion: number;

  @Column({
    name: "read_at",
    type: "timestamptz",
    nullable: true,
  })
  readAt: Date | null;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
  })
  createdAt: Date;
}
