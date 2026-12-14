import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { DataSource } from "typeorm";
import { FileDeletionStore } from "../../../../storage/file-deletion/file-deletion.store";
import {
  NotificationAudience,
  NotificationType,
} from "../../../notification/enum/notification.enum";
import { UserNotificationService } from "../../../notification/services/user-notification.service";
import { NotificationRealtimePublisher } from "../../../notification-realtime/services/notification-realtime-publisher.service";
import { DocumentFileService } from "../../document-file/service/document-file.service";
import { ExtractedDocumentQueueStatus } from "../entities/extracted-document-queue.entity";
import { ExtractedDocumentQueueRepository } from "../repository/extracted-document-queue.repository";
import { InvalidationResponseRepository } from "../repository/invalidation-response.repository";

export interface InvalidateExtractedDocumentQueueInput {
  queueId: string;
  response?: string;
  actorId: string;
}

@Injectable()
export class InvalidateExtractedDocumentQueueUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly queueRepository: ExtractedDocumentQueueRepository,
    private readonly documentFileService: DocumentFileService,
    private readonly invalidationResponseRepository: InvalidationResponseRepository,
    private readonly fileDeletionStore: FileDeletionStore,
    private readonly userNotification: UserNotificationService,
    private readonly realtimePublisher: NotificationRealtimePublisher,
  ) {}

  async execute(input: InvalidateExtractedDocumentQueueInput) {
    const result = await this.dataSource.transaction(async (manager) => {
      const queue = await this.queueRepository.findOneForUpdate(input.queueId, manager);

      if (!queue) {
        throw new NotFoundException(
          `Extracted document queue "${input.queueId}" was not found.`,
        );
      }

      if (queue.status !== ExtractedDocumentQueueStatus.PENDING) {
        throw new ConflictException(
          `Cannot invalidate a queue with status "${queue.status}".`,
        );
      }

      const documentFile = await this.documentFileService.findById(
        queue.document_file_id,
        manager,
      );

      await this.queueRepository.updateStatus(
        queue.id,
        ExtractedDocumentQueueStatus.INVALIDATED,
        manager,
      );

      const invalidationResponse = input.response
        ? await this.invalidationResponseRepository.create(
            {
              extracted_document_queue_id: queue.id,
              response: input.response,
            },
            manager,
          )
        : null;

      let notificationId: string | null = null;

      if (documentFile.uploader_id) {
        const notification = await this.userNotification.notifyQueueDocumentInvalidated(
          {
            queueDocumentId: queue.id,
            receiverId: documentFile.uploader_id,
            actorId: input.actorId,
          },
          manager,
        );

        notificationId = notification.id;
      }

      // Once invalidated, the S3 object is no longer needed.
      // Enqueue deletion in the same transaction so the worker can
      // retry failed S3 deletions. Keep the document_files row.
      if (documentFile.object_key) {
        await this.fileDeletionStore.enqueue(manager, documentFile.object_key);
      }

      return {
        notificationId,
        receiverId: documentFile.uploader_id,
        response: {
          id: queue.id,
          status: ExtractedDocumentQueueStatus.INVALIDATED,
          invalidation_response: invalidationResponse
            ? {
                id: invalidationResponse.id,
                response: invalidationResponse.response,
                created_at: invalidationResponse.created_at,
              }
            : null,
        },
      };
    });

    // Publish only after the transaction successfully commits.
    if (result.notificationId) {
      this.realtimePublisher.publishCreated({
        id: result.notificationId,
        type: NotificationType.QUEUE_DOCUMENT_INVALIDATED,
        audience: NotificationAudience.USER,
        receiverId: result.receiverId,
        divisionId: null,
        actorId: input.actorId,
      });
    }

    return result.response;
  }
}
