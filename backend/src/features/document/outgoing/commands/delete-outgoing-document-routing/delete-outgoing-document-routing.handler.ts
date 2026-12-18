import { NotFoundException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource } from "typeorm";
import { OutgoingDocumentRoutingRepository } from "../../repository/outgoing-document-routing.repository";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
import { DeleteOutgoingDocumentRoutingCommand } from "./delete-outgoing-document-routing.command";

@CommandHandler(DeleteOutgoingDocumentRoutingCommand)
export class DeleteOutgoingDocumentRoutingHandler
  implements ICommandHandler<DeleteOutgoingDocumentRoutingCommand>
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly outgoingDocumentRoutingRepository: OutgoingDocumentRoutingRepository,
    private readonly outgoingReadRepository: OutgoingDocumentReadRepository,
  ) {}

  async execute(command: DeleteOutgoingDocumentRoutingCommand): Promise<void> {
    const { outgoingDocumentId, routingId } = command;

    await this.dataSource.transaction(async (manager) => {
      const documentExists = await this.outgoingReadRepository.findById(
        outgoingDocumentId,
        manager,
      );

      if (!documentExists) {
        throw new NotFoundException("Outgoing document not found.");
      }

      const deleted =
        await this.outgoingDocumentRoutingRepository.deleteByIdAndOutgoingDocumentId(
          routingId,
          outgoingDocumentId,
          manager,
        );

      if (!deleted) {
        throw new NotFoundException("Outgoing document routing not found.");
      }
    });
  }
}
