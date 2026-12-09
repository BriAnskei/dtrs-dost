import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource } from "typeorm";

import {
  OutgoingDocumentEntity,
  OutgoingDocumentStatus,
} from "../../entities/outgoing-document-entity";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
import { OutgoingDocumentWriteRepository } from "../../repository/outgoing-documents.write.repository";
import { ArchiveOutgoingDocumentCommand } from "./archive-outgoing-document.command";
@Injectable()
@CommandHandler(ArchiveOutgoingDocumentCommand)
export class ArchiveOutgoingDocumentHandler
  implements ICommandHandler<ArchiveOutgoingDocumentCommand>
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly outgoingDocumentWriteRepository: OutgoingDocumentWriteRepository,
    private readonly outgoingDocumentReadRepository: OutgoingDocumentReadRepository,
  ) {}

  async execute(command: ArchiveOutgoingDocumentCommand): Promise<void> {
    const { id, archivedById } = command;

    await this.dataSource.transaction(async (manager) => {
      const document = await this.outgoingDocumentReadRepository.findForUpdate(
        manager,
        id,
      );

      if (!document) {
        throw new NotFoundException("Outgoing document not found or already archived.");
      }

      if (document.status !== OutgoingDocumentStatus.COMPLETED) {
        throw new ConflictException("Only completed outgoing documents can be archived.");
      }

      const archivedAt = new Date();

      const updated = await this.outgoingDocumentWriteRepository.update(manager, id, {
        archived_at: archivedAt,
        archived_by_id: archivedById,
      } satisfies Partial<OutgoingDocumentEntity>);

      if (!updated) {
        throw new ConflictException("Outgoing document could not be archived.");
      }
    });
  }
}
