import { Injectable, Logger } from "@nestjs/common";
import { CommandHandler, EventBus, ICommandHandler } from "@nestjs/cqrs";
import { DataSource } from "typeorm";
import { FileDeletionJobService } from "../../../../../storage/file-deletion/file-deletion.service";
import { buildDocumentKey } from "../../../../../storage/s3/buildDocumentKey";
import { S3Service } from "../../../../../storage/s3/s3.service";
import { capitalizeWords } from "../../../../../util/capitalizer";
import { DocumentAuditService } from "../../../audit/service/document-audit.service";
import { DocumentFileService } from "../../../document-file/service/document-file.service";
import { generateDocumentCode } from "../../../utils/document-code.util";
import { OutgoingDocumentWriteRepository } from "../../repository/outgoing-documents.write.repository";
import { CreateOutgoingDocumentCommand } from "./create-outgoing-document.command";

@CommandHandler(CreateOutgoingDocumentCommand)
@Injectable()
export class CreateOutgoingDocumentHandler
  implements ICommandHandler<CreateOutgoingDocumentCommand>
{
  private readonly logger = new Logger(CreateOutgoingDocumentHandler.name);

  constructor(
    private readonly repository: OutgoingDocumentWriteRepository,
    private readonly dataSource: DataSource,
    private readonly documentFileService: DocumentFileService,
    private readonly s3Service: S3Service,
    private readonly eventBus: EventBus,
    private readonly documentAudit: DocumentAuditService,

    private readonly fileDeletion: FileDeletionJobService,
  ) {}

  async execute(command: CreateOutgoingDocumentCommand) {
    const { dto, file, uploaderId } = command;

    const objectKey = buildDocumentKey("outgoing");
    let uploadCompleted = false;

    // Safety net, committed on its own connection BEFORE the upload.
    // If the process dies or the transaction rolls back, this job deletes the orphan.
    const cleanupJobId = await this.fileDeletion.protectUpload(objectKey);

    try {
      await this.s3Service.upload(objectKey, file.buffer, file.mimetype);
      uploadCompleted = true;

      const result = await this.dataSource.transaction(async (manager) => {
        const documentFile = await this.documentFileService.create(
          {
            file_name: file.originalname,
            object_key: objectKey,
            uploader_id: uploaderId,
          },
          manager,
        );
        const savedDocument = await this.repository.create(
          {
            document_file_id: documentFile.id,
            subject: capitalizeWords(dto.subject),
            to: capitalizeWords(dto.to),
            date_prepared: dto.date_prepared,
            summary: dto.summary,
          },
          manager,
        );

        const code = generateDocumentCode("outgoing", savedDocument.tracking_sequence);
        await this.documentFileService.updateCode(documentFile.id, code, manager);

        // The file is now referenced by committed rows: cancel the safety net
        // in the same transaction, so both commit (or roll back) together.
        await this.fileDeletion.confirmUpload(manager, cleanupJobId);

        return {
          id: savedDocument.id,
          documentFileId: documentFile.id,
          code,
        };
      });

      // this.eventBus.publish(
      //   new OutgoingDocumentCreatedEvent(
      //     result.id,
      //     result.documentFileId,
      //     uploaderId,
      //     dto.subject,
      //     dto.to,
      //   ),
      // );

      return result;
    } catch (error) {
      await this.fileDeletion.cleanupFailedUpload(
        objectKey,
        cleanupJobId,
        uploadCompleted,
      );
      throw error;
    }
  }
}
