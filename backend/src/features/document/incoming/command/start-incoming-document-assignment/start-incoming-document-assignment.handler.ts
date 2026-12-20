import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource, EntityManager } from "typeorm";
import { AdminNotificationService } from "../../../../notification/services/admin-notification.service";
import { NotificationRealtimePublisher } from "../../../../notification-realtime/services/notification-realtime-publisher.service";
import { DivisionService } from "../../../../user/service/division.service";
import {
  IncomingDocumentAssignmentEntity,
  OfficeType,
} from "../../entities/incoming-document-assignment.entity";
import { AssignmentStatus } from "../../enums/assignment-status.enum";
import { IncomingDocumentAssignmentsWriteRepository } from "../../repository/incoming-document-assignment-repository/incoming-document-assignment.write.repository";
import { IncomingDocumentsReadRepository } from "../../repository/incoming-document-repository/active/incoming-document.read.repository";
import { IncomingDocumentRoutingRepository } from "../../repository/incoming-document-routing-repository";
import { AssignmentCounterService } from "../../services/assignment-counter.service";
import { IncomingDocumentActivityService } from "../../services/incoming-document-activity.service";
import { StartIncomingDocumentAssignmentCommand } from "./start-incoming-document-assignment.command";

@CommandHandler(StartIncomingDocumentAssignmentCommand)
@Injectable()
export class StartIncomingDocumentAssignmentHandler
  implements ICommandHandler<StartIncomingDocumentAssignmentCommand>
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly writeRepository: IncomingDocumentAssignmentsWriteRepository,
    private readonly routingRepository: IncomingDocumentRoutingRepository,
    private readonly counterService: AssignmentCounterService,
    private readonly activityService: IncomingDocumentActivityService,
    private readonly divisionService: DivisionService,
    private readonly adminNotification: AdminNotificationService,
    private readonly realtimePublisher: NotificationRealtimePublisher,
    private readonly incomingReadRepository: IncomingDocumentsReadRepository,
  ) {}

  async execute(command: StartIncomingDocumentAssignmentCommand): Promise<void> {
    const { assignmentId, divisionId, actorId } = command;

    if (!divisionId) {
      throw new ForbiddenException("Only division users can perform this action.");
    }

    const result = await this.dataSource.transaction(async (manager) => {
      const assignment = await this.getAssignmentOrThrow(assignmentId, manager);

      if (!assignment.division_id || assignment.office_type !== OfficeType.DIVISION) {
        throw new ForbiddenException("This assignment is not assigned to a division.");
      }

      this.validatePendingStatus(assignment);

      const division = await this.divisionService.findById(divisionId, manager);

      if (!division) throw new NotFoundException("Division does not exist");

      const incomingDocument = await this.incomingReadRepository.findByIdWithFile(
        assignment.incoming_document_id,
        manager,
      );

      if (!incomingDocument)
        throw new NotFoundException("Incoming Document does not exist");

      await this.startAssignment(assignmentId, manager);

      await this.updateCounters(assignment, manager);

      await this.logAcknowledgement(
        assignment,
        division.id,
        divisionId,
        actorId,
        manager,
      );

      const notification =
        await this.adminNotification.notifyDivisionAssignmentAcknowledged(
          {
            documentId: assignment.incoming_document_id,
            assignmentId: assignment.id,
            documentCode: incomingDocument.document_file.code,
            subject: incomingDocument.subject,
            divisionId: division.id,
            divisionName: division.division_name,
            noticeOfAction: assignment.notice_of_action,
            noticeDescription: assignment.notice_description,
            actorId,
          },
          manager,
        );

      return {
        documentId: assignment.incoming_document_id,
        divisionId: assignment.division_id,
        officeType: assignment.office_type,
        notification,
        actorId,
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

    // Notify all other users currently viewing this incoming document.
    // No notification is published for this "start assignment" action, so we
    // pass an empty excludeRooms: every viewer of the document should refetch.
    this.realtimePublisher.publishIncomingDocumentOnChange({
      documentId: result.documentId,
      divisionId: result.divisionId,
      officeType: result.officeType,
      actorId: result.actorId,
      excludeRooms: [],
    });
  }

  private async getAssignmentOrThrow(
    assignmentId: string,
    manager: EntityManager,
  ): Promise<IncomingDocumentAssignmentEntity> {
    const assignment = await this.writeRepository.findForUpdate(assignmentId, manager);

    if (!assignment) {
      throw new NotFoundException(
        "Assignment does not exist. Please refresh the page and try again.",
      );
    }

    return assignment;
  }

  private validatePendingStatus(assignment: IncomingDocumentAssignmentEntity): void {
    if (assignment.status !== AssignmentStatus.PENDING) {
      throw new ConflictException(
        `Cannot start assignment. Its current status is ${assignment.status}.`,
      );
    }
  }

  private async startAssignment(
    assignmentId: string,
    manager: EntityManager,
  ): Promise<void> {
    const wasUpdated = await this.writeRepository.updatePendingToOngoing(
      assignmentId,
      manager,
    );

    if (!wasUpdated) {
      throw new ConflictException(
        "Unable to start assignment. Its status may have changed. Please refresh the page and try again.",
      );
    }
  }

  private async updateCounters(
    assignment: IncomingDocumentAssignmentEntity,
    manager: EntityManager,
  ): Promise<void> {
    const changes = AssignmentCounterService.statusTransitionChanges(
      assignment.status,
      AssignmentStatus.ONGOING,
    );

    const routingId = await this.resolveRoutingId(assignment, manager);

    if (routingId) {
      await this.counterService.adjustIncomingRoutingtCounts(routingId, changes, manager);
    }

    await this.counterService.adjustIncomingGlobalCounts(
      assignment.incoming_document_id,
      changes,
      manager,
    );
  }

  private async resolveRoutingId(
    assignment: IncomingDocumentAssignmentEntity,
    manager: EntityManager,
  ): Promise<string | null> {
    if (assignment.office_type !== OfficeType.DIVISION || !assignment.division_id) {
      return null;
    }

    const routing = await this.routingRepository.findByIncomingDocumentAndDivision(
      assignment.incoming_document_id,
      assignment.division_id,
      manager,
    );

    return routing?.id ?? null;
  }

  private async logAcknowledgement(
    assignment: IncomingDocumentAssignmentEntity,
    divisionName: string,
    divisionId: string,
    actorId: string,
    manager: EntityManager,
  ): Promise<void> {
    await this.activityService.assignmentAcknowledged(manager, {
      incomingDocumentId: assignment.incoming_document_id,
      assignmentId: assignment.id,
      actorId,
      officeType: assignment.office_type,
      divisionId,
      divisionName,
      noticeOfAction: assignment.notice_of_action,
    });
  }
}
