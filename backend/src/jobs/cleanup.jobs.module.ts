import { Module } from "@nestjs/common";
import { DocumentAuditModule } from "../features/document/audit/document-audit.module";
import { NotificationModule } from "../features/notification/notification.module";
import { CleanupJobsService } from "./cleanup.jobs.service";

@Module({
  imports: [DocumentAuditModule, NotificationModule],
  providers: [CleanupJobsService],
})
export class CleanupJobsModule {}
