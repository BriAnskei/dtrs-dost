import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource, QueryFailedError } from "typeorm";
import { DivisionRepository } from "../../../../user/repository/division.repository";
import { OutgoingDocumentStatus } from "../../entities/outgoing-document-entity";
import { OutgoingDocumentRoutingRepository } from "../../repository/outgoing-document-routing.repository";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
import { OutgoingDocumentWriteRepository } from "../../repository/outgoing-documents.write.repository";
import { AssignOutgoingDocumentToDivisionCommand } from "./assign-outgoing-document-to-division.command";

@CommandHandler(AssignOutgoingDocumentToDivisionCommand)
@Injectable()
export class AssignOutgoingDocumentToDivisionHandler
  implements ICommandHandler<AssignOutgoingDocumentToDivisionCommand>
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly outgoingDocumentReadRepository: OutgoingDocumentReadRepository,
    private readonly outgoingDocumentRoutingRepository: OutgoingDocumentRoutingRepository,
    private readonly divisionRepository: DivisionRepository,
  ) {}

  async execute(command: AssignOutgoingDocumentToDivisionCommand): Promise<void> {
    const { outgoingDocumentId, divisionId } = command;

    try {
      return await this.dataSource.transaction(async (manager) => {
        const outgoingDocument = await this.outgoingDocumentReadRepository.findForUpdate(
          manager,
          outgoingDocumentId,
        );

        if (!outgoingDocument) {
          throw new NotFoundException("Outgoing document not found.");
        }

        if (outgoingDocument.archived_at !== null) {
          throw new ConflictException("Cannot assign an archived outgoing document.");
        }

        if (outgoingDocument.status !== OutgoingDocumentStatus.FOR_RELEASE) {
          throw new ConflictException(
            "Only outgoing documents with FOR_RELEASE status can be assigned to a division.",
          );
        }

        const division = await this.divisionRepository.findOne(divisionId, manager);

        if (!division) {
          throw new NotFoundException("Division not found.");
        }

        const existingRouting =
          await this.outgoingDocumentRoutingRepository.findByDocumentAndDivision(
            outgoingDocumentId,
            divisionId,
            manager,
          );

        if (existingRouting) {
          throw new ConflictException(
            "Outgoing document is already assigned to this division.",
          );
        }

        await this.outgoingDocumentRoutingRepository.create(
          outgoingDocumentId,
          divisionId,
          manager,
        );
      });
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (
          error as QueryFailedError & {
            driverError?: {
              code?: string;
              constraint?: string;
            };
          }
        ).driverError?.constraint === "uq_outgoing_document_routing"
      ) {
        throw new ConflictException(
          "Outgoing document is already assigned to this division.",
        );
      }

      throw error;
    }
  }
}
