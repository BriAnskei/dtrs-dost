import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from "typeorm";
import { DivisionEntity } from "../../../user/entities/division.entity";
import { OutgoingDocumentEntity } from "./outgoing-document-entity";

@Entity("outgoing_document_routings")
@Unique("uq_outgoing_document_routing", ["outgoing_document_id", "division_id"])
@Index("idx_odr_division_id", ["division_id"])
export class OutgoingDocumentRoutingEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  outgoing_document_id!: string;

  @ManyToOne(
    () => OutgoingDocumentEntity,
    (document) => document.routings,
    {
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
  )
  @JoinColumn({
    name: "outgoing_document_id",
    foreignKeyConstraintName: "fk_odr_outgoing_document",
  })
  outgoing_document!: OutgoingDocumentEntity;

  @Column({ type: "uuid" })
  division_id!: string;

  @ManyToOne(() => DivisionEntity, {
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  })
  @JoinColumn({
    name: "division_id",
    foreignKeyConstraintName: "fk_odr_division",
  })
  division!: DivisionEntity;

  @CreateDateColumn({
    type: "timestamptz",
    default: () => "NOW()",
    nullable: false,
  })
  routed_at!: Date;
}
