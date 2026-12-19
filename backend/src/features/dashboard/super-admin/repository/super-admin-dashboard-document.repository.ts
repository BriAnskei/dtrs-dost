import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { DashboardDocumentCountResult } from "../types/incoming-dashboard-statistics.type";
import { SuperAdminDashboardMonthlyDocumentCountRaw } from "../types/super-admin-dashboard-monthly-document-count.types";

interface DashboardDocumentCountRaw {
  incoming_active_count: string;
  outgoing_active_count: string;
  incoming_archived_count: string;
  outgoing_archived_count: string;
}

@Injectable()
export class SuperAdminDashboardDocumentRepository {
  private static readonly APP_TIME_ZONE = "Asia/Manila";

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getDocumentCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<DashboardDocumentCountResult> {
    const parameters: string[] = [];
    const dateConditions: string[] = [];

    if (startDate) {
      parameters.push(startDate);

      dateConditions.push(
        `created_at >= (
          CAST($${parameters.length} AS date)::timestamp
          AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    if (endDate) {
      parameters.push(endDate);

      dateConditions.push(
        `created_at < (
          (CAST($${parameters.length} AS date) + 1)::timestamp
          AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
        )`,
      );
    }

    const dateFilter = dateConditions.length
      ? `AND ${dateConditions.join("\n AND ")}`
      : "";

    const rows = await this.dataSource.query<DashboardDocumentCountRaw[]>(
      `
        SELECT
          (
            SELECT COUNT(*)
            FROM incoming_documents
            WHERE archived_at IS NULL
            ${dateFilter}
          )::text AS incoming_active_count,

          (
            SELECT COUNT(*)
            FROM outgoing_documents
            WHERE archived_at IS NULL
            ${dateFilter}
          )::text AS outgoing_active_count,

          (
            SELECT COUNT(*)
            FROM incoming_documents
            WHERE archived_at IS NOT NULL
            ${dateFilter}
          )::text AS incoming_archived_count,

          (
            SELECT COUNT(*)
            FROM outgoing_documents
            WHERE archived_at IS NOT NULL
            ${dateFilter}
          )::text AS outgoing_archived_count
      `,
      parameters,
    );

    const result = rows[0];

    return {
      incomingActiveCount: Number(result.incoming_active_count),
      outgoingActiveCount: Number(result.outgoing_active_count),
      incomingArchivedCount: Number(result.incoming_archived_count),
      outgoingArchivedCount: Number(result.outgoing_archived_count),
    };
  }

  async getMonthlyDocumentCounts(): Promise<{
    year: number;
    monthlyCounts: SuperAdminDashboardMonthlyDocumentCountRaw[];
  }> {
    const rows = await this.dataSource.query<
      (SuperAdminDashboardMonthlyDocumentCountRaw & {
        year: number;
      })[]
    >(
      `
        WITH year_bounds AS (
          SELECT
            EXTRACT(
              YEAR FROM CURRENT_TIMESTAMP AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
            )::int AS year
        ),

        date_bounds AS (
          SELECT
            year,
            (
              MAKE_DATE(year, 1, 1)::timestamp
              AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
            ) AS start_at,
            (
              MAKE_DATE(year + 1, 1, 1)::timestamp
              AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
            ) AS end_at
          FROM year_bounds
        ),

        months AS (
          SELECT
            GENERATE_SERIES(
              MAKE_DATE(year, 1, 1),
              MAKE_DATE(year, 12, 1),
              INTERVAL '1 month'
            )::date AS month
          FROM date_bounds
        ),

        incoming_counts AS (
          SELECT
            DATE_TRUNC(
              'month',
              incoming.created_at AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
            )::date AS month,
            COUNT(*) AS total
          FROM incoming_documents incoming
          CROSS JOIN date_bounds bounds
          WHERE incoming.archived_at IS NULL
            AND incoming.created_at >= bounds.start_at
            AND incoming.created_at < bounds.end_at
          GROUP BY 1
        ),

        outgoing_counts AS (
          SELECT
            DATE_TRUNC(
              'month',
              outgoing.created_at AT TIME ZONE '${SuperAdminDashboardDocumentRepository.APP_TIME_ZONE}'
            )::date AS month,
            COUNT(*) AS total
          FROM outgoing_documents outgoing
          CROSS JOIN date_bounds bounds
          WHERE outgoing.archived_at IS NULL
            AND outgoing.created_at >= bounds.start_at
            AND outgoing.created_at < bounds.end_at
          GROUP BY 1
        )

        SELECT
          bounds.year AS year,
          EXTRACT(MONTH FROM months.month)::int AS month,
          COALESCE(incoming_counts.total, 0)::text AS incoming_count,
          COALESCE(outgoing_counts.total, 0)::text AS outgoing_count
        FROM months
        CROSS JOIN date_bounds bounds
        LEFT JOIN incoming_counts
          ON incoming_counts.month = months.month
        LEFT JOIN outgoing_counts
          ON outgoing_counts.month = months.month
        ORDER BY months.month ASC
      `,
    );

    return {
      year: rows[0]?.year ?? new Date().getFullYear(),
      monthlyCounts: rows.map((row) => ({
        month: row.month,
        incoming_count: row.incoming_count,
        outgoing_count: row.outgoing_count,
      })),
    };
  }
}
