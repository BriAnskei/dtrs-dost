import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DocumentAuditCleanupService } from "../features/document/audit/service/document-audit-cleanup.service";
import { NotificationCleanupService } from "../features/notification/services/notification-cleanup.service";

@Injectable()
export class CleanupJobsService {
  private readonly logger = new Logger(CleanupJobsService.name);

  constructor(
    private readonly documentAuditCleanupService: DocumentAuditCleanupService,
    private readonly notificationCleanupService: NotificationCleanupService,
  ) {}

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT, {
    waitForCompletion: true,
  })
  async handleMonthlyCleanup(): Promise<void> {
    const startedAt = Date.now();

    this.logger.log("Starting monthly cleanup jobs.");

    try {
      const deletedAudits =
        await this.documentAuditCleanupService.cleanupExpiredDocumentAudits();

      const deletedNotifications =
        await this.notificationCleanupService.cleanupExpiredNotifications();

      const duration = Date.now() - startedAt;

      this.logger.log(
        [
          "Monthly cleanup jobs completed.",
          `Document audits deleted: ${deletedAudits}.`,
          `Notifications deleted: ${deletedNotifications}.`,
          `Total duration: ${duration}ms.`,
        ].join(" "),
      );
    } catch (error) {
      this.logger.error(
        "Monthly cleanup jobs failed.",
        error instanceof Error ? error.stack : String(error),
      );

      throw error;
    }
  }
}
