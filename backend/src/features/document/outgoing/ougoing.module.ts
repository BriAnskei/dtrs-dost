import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OutgoingDocumentNotificationHandler } from "../../../common/event-handlers/outgoing-document.notification.handler";
import { OutgoingDocumentAuditHandler } from "../../../common/event-handlers/outgoing-document-audit.handler";
import { FileDeletionModule } from "../../../storage/file-deletion/file-deletion.module";
import { StorageModule } from "../../../storage/storage.module";
import { DocumentAuditModule } from "../audit/document-audit.module";
import { DocumentFileModule } from "../document-file/document-file.module";
import { CreateOutgoingDocumentHandler } from "./commands/create-outgoing-document/create-outgoing-document.handler";
import { OutgoingDocumentController } from "./controller/outgoing-document-controller";
import { OutgoingDocumentEntity } from "./entities/outgoing-document-entity";
import { FindOutgoingDocumentsHandler } from "./queries/find-outgoing-documents/find-outgoing-documents.handler";
import { OutgoingDocumentReadRepository } from "./repository/outgoing-document.read.repository";
import { OutgoingDocumentWriteRepository } from "./repository/outgoing-documents.write.repository";

@Module({
  imports: [
    TypeOrmModule.forFeature([OutgoingDocumentEntity]),
    DocumentFileModule,
    StorageModule,
    DocumentAuditModule,
    FileDeletionModule,
  ],
  controllers: [OutgoingDocumentController],
  providers: [
    OutgoingDocumentReadRepository,
    OutgoingDocumentWriteRepository,
    CreateOutgoingDocumentHandler,

    CreateOutgoingDocumentHandler,
    FindOutgoingDocumentsHandler,

    OutgoingDocumentAuditHandler,
    OutgoingDocumentNotificationHandler,
  ],
})
export class OutgoingDocumentModule {}
