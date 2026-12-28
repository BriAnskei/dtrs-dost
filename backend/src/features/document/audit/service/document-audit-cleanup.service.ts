import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DataSource } from "typeorm";

@Injectable()
export class DocumentAuditCleanupService {
  private readonly logger = new Logger(DocumentAuditCleanupService.name);

  private static readonly BATCH_SIZE = 1000;

  constructor(private readonly dataSource: DataSource) {}

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT, {
    waitForCompletion: true,
  })
  async cleanupExpiredDocumentAudits(): Promise<void> {
    const startedAt = Date.now();

    let totalDeleted = 0;
    let deleted: number;

    do {
      const deletedRows: Array<{ id: string }> = await this.dataSource.query(
        `
            WITH expired_audits AS (
              SELECT id
              FROM document_audits
              WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '12 months'
              ORDER BY created_at ASC, id ASC
              LIMIT $1
            )
            DELETE FROM document_audits AS audit
            USING expired_audits AS expired
            WHERE audit.id = expired.id
            RETURNING audit.id
          `,
        [DocumentAuditCleanupService.BATCH_SIZE],
      );

      deleted = deletedRows.length;
      totalDeleted += deleted;
    } while (deleted === DocumentAuditCleanupService.BATCH_SIZE);

    const duration = Date.now() - startedAt;

    if (totalDeleted > 0) {
      this.logger.log(
        `Deleted ${totalDeleted} expired document audits. Duration: ${duration}ms`,
      );
    } else {
      this.logger.log(`No expired document audits found. Duration: ${duration}ms`);
    }
  }
}
