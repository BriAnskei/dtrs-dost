import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { IncomingDocumentStatus } from "../../../document/incoming/entities/incoming-document-entity";
import { OutgoingDocumentStatus } from "../../../document/outgoing/entities/outgoing-document-entity";
import {
  AdminDashboardDocumentCountRaw,
  AdminDashboardDocumentCountResult,
} from "../types/admin-dashboard-document-counts.types";
import {
  AdminDashboardDocumentStatusCountRaw,
  AdminDashboardDocumentStatusCountResult,
} from "../types/admin-dashboard-document-status-count.types";

@Injectable()
export class AdminDashboardDocumentRepository {
  private static readonly APP_TIME_ZONE = "Asia/Manila";

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getDocumentCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<AdminDashboardDocumentCountResult> {
    const parameters: string[] = [];
    const dateConditions: string[] = [];

    if (startDate) {
      parameters.push(startDate);

      dateConditions.push(
        `created_at >= (
          CAST($${parameters.length} AS date)::timestamp
          AT TIME ZONE '${AdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    if (endDate) {
      parameters.push(endDate);

      dateConditions.push(
        `created_at < (
          (CAST($${parameters.length} AS date) + 1)::timestamp
          AT TIME ZONE '${AdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    const dateFilter = dateConditions.length
      ? `AND ${dateConditions.join("\n AND ")}`
      : "";

    const rows = await this.dataSource.query<AdminDashboardDocumentCountRaw[]>(
      `
        SELECT
          (
            SELECT COUNT(*)
            FROM incoming_documents
            WHERE archived_at IS NULL
            ${dateFilter}
          )::text AS incoming_count,

          (
            SELECT COUNT(*)
            FROM outgoing_documents
            WHERE archived_at IS NULL
            ${dateFilter}
          )::text AS outgoing_count,

          (
            SELECT COUNT(*)
            FROM extracted_document_queues
            WHERE status = 'PENDING'
            ${dateFilter}
          )::text AS pending_validation_count
      `,
      parameters,
    );

    const result = rows[0];

    const incomingDocumentCount = Number(result.incoming_count);
    const outgoingDocumentCount = Number(result.outgoing_count);

    return {
      totalDocumentCount: incomingDocumentCount + outgoingDocumentCount,
      incomingDocumentCount,
      outgoingDocumentCount,
      pendingValidationCount: Number(result.pending_validation_count),
    };
  }

  async getDocumentStatusCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<AdminDashboardDocumentStatusCountResult> {
    const parameters: string[] = [];
    const dateConditions: string[] = [];

    if (startDate) {
      parameters.push(startDate);

      dateConditions.push(
        `created_at >= (
          CAST($${parameters.length} AS date)::timestamp
          AT TIME ZONE '${AdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    if (endDate) {
      parameters.push(endDate);

      dateConditions.push(
        `created_at < (
          (CAST($${parameters.length} AS date) + 1)::timestamp
          AT TIME ZONE '${AdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    const dateFilter = dateConditions.length
      ? `AND ${dateConditions.join("\n AND ")}`
      : "";

    const rows = await this.dataSource.query<AdminDashboardDocumentStatusCountRaw[]>(
      `
        WITH incoming_counts AS (
          SELECT
            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 1}
            )::text AS incoming_pending,

            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 2}
            )::text AS incoming_ongoing,

            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 3}
            )::text AS incoming_complete

          FROM incoming_documents
          WHERE archived_at IS NULL
          ${dateFilter}
        ),

        outgoing_counts AS (
          SELECT
            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 4}
            )::text AS outgoing_for_release,

            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 5}
            )::text AS outgoing_released,

            COUNT(*) FILTER (
              WHERE status = $${parameters.length + 6}
            )::text AS outgoing_completed

          FROM outgoing_documents
          WHERE archived_at IS NULL
          ${dateFilter}
        )

        SELECT
          incoming_counts.incoming_pending,
          incoming_counts.incoming_ongoing,
          incoming_counts.incoming_complete,
          outgoing_counts.outgoing_for_release,
          outgoing_counts.outgoing_released,
          outgoing_counts.outgoing_completed

        FROM incoming_counts
        CROSS JOIN outgoing_counts
      `,
      [
        ...parameters,
        IncomingDocumentStatus.PENDING,
        IncomingDocumentStatus.ONGOING,
        IncomingDocumentStatus.COMPLETE,
        OutgoingDocumentStatus.FOR_RELEASE,
        OutgoingDocumentStatus.RELEASED,
        OutgoingDocumentStatus.COMPLETED,
      ],
    );

    const result = rows[0];

    const incoming = {
      pending: Number(result.incoming_pending),
      ongoing: Number(result.incoming_ongoing),
      complete: Number(result.incoming_complete),
      total:
        Number(result.incoming_pending) +
        Number(result.incoming_ongoing) +
        Number(result.incoming_complete),
    };

    const outgoing = {
      forRelease: Number(result.outgoing_for_release),
      released: Number(result.outgoing_released),
      completed: Number(result.outgoing_completed),
      total:
        Number(result.outgoing_for_release) +
        Number(result.outgoing_released) +
        Number(result.outgoing_completed),
    };

    return {
      incoming,
      outgoing,
      totalDocuments: incoming.total + outgoing.total,
    };
  }
}
