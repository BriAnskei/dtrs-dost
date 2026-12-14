import { ConflictException, ForbiddenException, NotFoundException } from "@nestjs/common";
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DataSource, EntityManager } from "typeorm";
import { Role } from "../../../../../auth/authorization/enum/roles.enum";
import {
  NotificationAudience,
  NotificationType,
} from "../../../../notification/enum/notification.enum";
import { AdminNotificationService } from "../../../../notification/services/admin-notification.service";
import { DivisionNotificationService } from "../../../../notification/services/division-notification.service";
import { NotificationRealtimePublisher } from "../../../../notification-realtime/services/notification-realtime-publisher.service";
import { DivisionEntity } from "../../../../user/entities/division.entity";
import { DivisionService } from "../../../../user/service/division.service";
import { DocumentFileService } from "../../../document-file/service/document-file.service";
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
import { CompleteIncomingDocumentAssignmentCommand } from "./complete-incoming-document-assignment.command";

@CommandHandler(CompleteIncomingDocumentAssignmentCommand)
export class CompleteIncomingDocumentAssignmentHandler
  implements ICommandHandler<CompleteIncomingDocumentAssignmentCommand>
{
  constructor(
    private readonly assignmentWriteRepository: IncomingDocumentAssignmentsWriteRepository,
    private readonly routingRepository: IncomingDocumentRoutingRepository,
    private readonly counterService: AssignmentCounterService,
    private readonly dataSource: DataSource,

    private readonly activityService: IncomingDocumentActivityService,
    private readonly divisionService: DivisionService,

    private readonly incomingRepository: IncomingDocumentsReadRepository,
    private readonly documentFile: DocumentFileService,

    private readonly adminNotification: AdminNotificationService,
    private readonly divisionNotification: DivisionNotificationService,

    private readonly realtimePublisher: NotificationRealtimePublisher,
  ) {}

  async execute(command: CompleteIncomingDocumentAssignmentCommand): Promise<void> {
    const { assignmentId, userId, userRole, dto } = command;

    const MAIN_TYPE_ROLE_ALLOWED = [Role.Admin, Role.SuperAdmin];
    const DIVISION_TYPE_ROLE_ALLOWED = [Role.Division];

    const result = await this.dataSource.transaction(async (manager) => {
      const assignment = await this.assignmentWriteRepository.findForUpdate(
        assignmentId,
        manager,
      );

      if (!assignment) {
        throw new NotFoundException("Incoming document assignment not found.");
      }

      if (
        assignment.office_type === OfficeType.MAIN &&
        !MAIN_TYPE_ROLE_ALLOWED.includes(userRole)
      ) {
        throw new ForbiddenException(
          "You are not allowed to complete main office assignments.",
        );
      }

      if (
        assignment.office_type === OfficeType.DIVISION &&
        !DIVISION_TYPE_ROLE_ALLOWED.includes(userRole)
      ) {
        throw new ForbiddenException(
          "You are not allowed to complete division assignments.",
        );
      }

      const incomingDocument = await this.incomingRepository.findById(
        assignment.incoming_document_id,
        manager,
      );

      if (!incomingDocument)
        throw new NotFoundException(
          "We could not find the incoming document. It may have been moved or deleted.",
        );

      const documentFile = await this.documentFile.findById(
        incomingDocument.document_file_id,
      );

      if (!documentFile.code) {
        throw new NotFoundException(
          "This incoming document is missing a tracking code and cannot be processed.",
        );
      }

      if (
        ![AssignmentStatus.PENDING, AssignmentStatus.ONGOING].includes(assignment.status)
      ) {
        throw new ConflictException("Incoming document assignment cannot be completed.");
      }

      const res = await this.assignmentWriteRepository.complete(
        assignmentId,
        dto.actionTaken.trim(),
        userId,
        manager,
      );

      if (!res)
        throw new ConflictException(
          "Incoming document assignment could not be completed.",
        );

      // The assignment just transitioned PENDING/ONGOING -> COMPLETE, so the
      // "active" bucket drops by one and the "completed" bucket grows by one.
      // `total` is unchanged: the assignment still exists, only its status moved.
      await this.adjustCompletionCounts(assignment, manager);

      let division: DivisionEntity | undefined;
      let mainOfficeNotificationId: string | null = null;
      const adminDivisionNotificationId: string | null = null;
      let divisionNotificationId: string | null = null;

      if (assignment.office_type === OfficeType.DIVISION && assignment.division_id) {
        division = await this.divisionService.findById(assignment.division_id);

        const notificationPayload = {
          assignmentId: assignment.id,
          divisionId: division.id,
          divisionName: division.division_name,
          documentId: incomingDocument.id,
          subject: incomingDocument.subject,
          actorId: userId,
          documentCode: documentFile.code,
        };

        const adminNotification =
          await this.adminNotification.notifyDivisionAssignmentActionSubmitted(
            notificationPayload,
            manager,
          );
        mainOfficeNotificationId = adminNotification.id ?? null;

        const divisionNotification =
          await this.divisionNotification.notifyMainOfficeAssignmentActionSubmitted(
            notificationPayload,
            manager,
          );

        divisionNotificationId = divisionNotification.id ?? null;
      } else if (assignment.office_type === OfficeType.MAIN) {
        const mainOfficeNotification =
          await this.adminNotification.notifyMainOfficeAssignmentActionSubmitted(
            {
              documentId: incomingDocument.id,
              assignmentId: assignmentId,
              documentCode: documentFile.code,
              subject: incomingDocument.subject,
              actorId: userId,
            },
            manager,
          );

        mainOfficeNotificationId = mainOfficeNotification.id ?? null;
      }

      await this.activityService.assignmentActionTaken(manager, {
        incomingDocumentId: assignment.incoming_document_id,
        actorId: userId,
        assignmentId: assignmentId,
        officeType: assignment.office_type,
        actionTaken: dto.actionTaken,
        ...(assignment.office_type === OfficeType.DIVISION && {
          divisionId: division?.id,
          divisionName: division?.division_name,
        }),
      });
      return {
        mainOfficeNotificationId: mainOfficeNotificationId,
        adminDivisionNotificationId,
        divisionNotificationId,
        divisionId: division?.id ?? null,
      };
    });

    if (result.mainOfficeNotificationId) {
      this.realtimePublisher.publishCreated({
        id: result.mainOfficeNotificationId,
        type: NotificationType.MAIN_OFFICE_ASSIGNMENT_ACTION_SUBMITTED,
        audience: NotificationAudience.ADMIN_AND_SUPER_ADMIN,
        receiverId: null,
        divisionId: null,
        actorId: userId,
      });
    }

    if (result.adminDivisionNotificationId) {
      this.realtimePublisher.publishCreated({
        id: result.adminDivisionNotificationId,
        type: NotificationType.DIVISION_ASSIGNMENT_ACTION_SUBMITTED,
        audience: NotificationAudience.ADMIN_AND_SUPER_ADMIN,
        receiverId: null,
        divisionId: null,
        actorId: userId,
      });
    }

    if (result.divisionNotificationId) {
      this.realtimePublisher.publishCreated({
        id: result.divisionNotificationId,
        type: NotificationType.DIVISION_ASSIGNMENT_ACTION_SUBMITTED,
        audience: NotificationAudience.DIVISION,
        receiverId: null,
        divisionId: result.divisionId,
        actorId: userId,
      });
    }
  }

  /**
   * Resolves the routing id for a division assignment (same lookup the delete
   * handler uses) and applies the status-transition delta to both counters.
   *
   * MAIN assignments have no routing, so only the global counter is updated.
   */
  private async adjustCompletionCounts(
    assignment: IncomingDocumentAssignmentEntity,
    manager: EntityManager,
  ): Promise<void> {
    // PENDING/ONGOING -> COMPLETE: moves one unit out of `ongoing` into
    // `complete`. `total` is unchanged, the assignment still exists.
    const changes = AssignmentCounterService.statusTransitionChanges(
      assignment.status,
      AssignmentStatus.COMPLETE,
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
}
