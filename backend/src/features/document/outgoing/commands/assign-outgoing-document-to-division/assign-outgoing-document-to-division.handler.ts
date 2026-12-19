import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource, QueryFailedError } from "typeorm";
import { DivisionNotificationService } from "../../../../notification/services/division-notification.service";
import { NotificationRealtimePublisher } from "../../../../notification-realtime/services/notification-realtime-publisher.service";
import { DivisionRepository } from "../../../../user/repository/division.repository";
import { DocumentFileService } from "../../../document-file/service/document-file.service";
import { OutgoingDocumentRoutingRepository } from "../../repository/outgoing-document-routing.repository";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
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
    private readonly divisionNotification: DivisionNotificationService,
    private readonly realtimePublisher: NotificationRealtimePublisher,
    private readonly documentFileService: DocumentFileService,
  ) {}

  async execute(command: AssignOutgoingDocumentToDivisionCommand): Promise<void> {
    const { outgoingDocumentId, divisionId, actorId } = command;

    try {
      const result = await this.dataSource.transaction(async (manager) => {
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

        const documentFile = await this.documentFileService.findById(
          outgoingDocument.document_file_id,
          manager,
        );

        if (!documentFile)
          throw new NotFoundException("Outgoing document file not found.");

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

        const notification =
          await this.divisionNotification.notifyOutgoingDocumentDistributed(
            {
              documentId: outgoingDocument.id,
              documentCode: documentFile.code,
              subject: outgoingDocument.subject,
              divisionId: division.id,
              divisionName: division.division_name,
              actorId,
            },
            manager,
          );

        return {
          notification,
        };
      });

      const notification = result.notification;
      this.realtimePublisher.publishCreated({
        id: notification.id,
        type: notification.type,
        audience: notification.audience,
        receiverId: notification.receiverId,
        divisionId: notification.divisionId,
        actorId: notification.actorId,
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
