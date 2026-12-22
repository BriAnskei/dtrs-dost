import { BadRequestException, Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { decodeCursor, encodeCursor } from "../../../../common/pagination/cursor";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import { OfficeType } from "../../../document/incoming/entities/incoming-document-assignment.entity";
import { AssignmentStatus } from "../../../document/incoming/enums/assignment-status.enum";
import {
  DivisionDashboardAssignmentCounts,
  DivisionDashboardDateRange,
} from "../types/division-dashboard-summary";

interface DivisionDashboardRawResult {
  pending_assignments: number | string;
  routed_incoming_documents: number | string;
  completed_assignments: number | string;
  average_turnaround_days: number | string | null;
}

interface DivisionDashboardAssignmentCountsRaw {
  total_assignments: number | string;
  pending_assignments: number | string;
  ongoing_assignments: number | string;
  completed_assignments: number | string;
}

interface DivisionPendingNoticeCursor {
  id: string;
}

export interface DivisionPendingNoticeRecord {
  id: string;
  subject: string;
  code: string;
  notice_of_action: string;
  created_at: Date;
}

@Injectable()
export class DivisionDashboardRepository {
  constructor(private readonly dataSource: DataSource) {}

  async getSummary(divisionId: string, dateRange: DivisionDashboardDateRange) {
    const query = `
      SELECT
        (
          SELECT COUNT(*)::int
          FROM incoming_document_assignments assignment
          INNER JOIN incoming_documents document
            ON document.id = assignment.incoming_document_id
          WHERE
            assignment.division_id = $1
            AND assignment.office_type = 'DIVISION'
            AND assignment.status = 'PENDING'
            AND document.archived_at IS NULL
            AND assignment.created_at >= (
              $2::date::timestamp AT TIME ZONE 'Asia/Manila'
            )
            AND assignment.created_at < (
              ($3::date + 1)::timestamp AT TIME ZONE 'Asia/Manila'
            )
        ) AS pending_assignments,

        (
          SELECT COUNT(DISTINCT routing.incoming_document_id)::int
          FROM incoming_document_routings routing
          INNER JOIN incoming_documents document
            ON document.id = routing.incoming_document_id
          WHERE
            routing.division_id = $1
            AND document.archived_at IS NULL
            AND routing.routed_at >= (
              $2::date::timestamp AT TIME ZONE 'Asia/Manila'
            )
            AND routing.routed_at < (
              ($3::date + 1)::timestamp AT TIME ZONE 'Asia/Manila'
            )
        ) AS routed_incoming_documents,

        (
          SELECT COUNT(*)::int
          FROM incoming_document_assignments assignment
          INNER JOIN incoming_documents document
            ON document.id = assignment.incoming_document_id
          WHERE
            assignment.division_id = $1
            AND assignment.office_type = 'DIVISION'
            AND assignment.status = 'COMPLETE'
            AND document.archived_at IS NULL
            AND assignment.created_at >= (
              $2::date::timestamp AT TIME ZONE 'Asia/Manila'
            )
            AND assignment.created_at < (
              ($3::date + 1)::timestamp AT TIME ZONE 'Asia/Manila'
            )
        ) AS completed_assignments,

        (
          SELECT ROUND(
            AVG(
              EXTRACT(
                EPOCH FROM (
                  assignment.action_taken_at - assignment.created_at
                )
              ) / 86400.0
            )::numeric,
            2
          )
          FROM incoming_document_assignments assignment
          INNER JOIN incoming_documents document
            ON document.id = assignment.incoming_document_id
          WHERE
            assignment.division_id = $1
            AND assignment.office_type = 'DIVISION'
            AND assignment.status = 'COMPLETE'
            AND assignment.action_taken_at IS NOT NULL
            AND document.archived_at IS NULL
            AND assignment.created_at >= (
              $2::date::timestamp AT TIME ZONE 'Asia/Manila'
            )
            AND assignment.created_at < (
              ($3::date + 1)::timestamp AT TIME ZONE 'Asia/Manila'
            )
        ) AS average_turnaround_days
    `;

    const rows = await this.dataSource.query<DivisionDashboardRawResult[]>(query, [
      divisionId,
      dateRange.startDate,
      dateRange.endDate,
    ]);

    const result = rows[0];

    return {
      pending_assignments: Number(result.pending_assignments),
      routed_incoming_documents: Number(result.routed_incoming_documents),
      completed_assignments: Number(result.completed_assignments),
      average_turnaround_days:
        result.average_turnaround_days === null
          ? null
          : Number(result.average_turnaround_days),
    };
  }

  async getAssignmentCounts(
    divisionId: string,
    dateRange: DivisionDashboardDateRange,
  ): Promise<Omit<DivisionDashboardAssignmentCounts, "date_range">> {
    const query = `
      SELECT
        COUNT(*)::int AS total_assignments,

        COUNT(*) FILTER (
          WHERE assignment.status = 'PENDING'
        )::int AS pending_assignments,

        COUNT(*) FILTER (
          WHERE assignment.status = 'ONGOING'
        )::int AS ongoing_assignments,

        COUNT(*) FILTER (
          WHERE assignment.status = 'COMPLETE'
        )::int AS completed_assignments

      FROM incoming_document_assignments assignment

      INNER JOIN incoming_documents document
        ON document.id = assignment.incoming_document_id

      WHERE
        assignment.division_id = $1
        AND assignment.office_type = 'DIVISION'
        AND document.archived_at IS NULL

        AND assignment.created_at >= (
          $2::date::timestamp AT TIME ZONE 'Asia/Manila'
        )

        AND assignment.created_at < (
          ($3::date + 1)::timestamp AT TIME ZONE 'Asia/Manila'
        )
    `;

    const rows = await this.dataSource.query<DivisionDashboardAssignmentCountsRaw[]>(
      query,
      [divisionId, dateRange.startDate, dateRange.endDate],
    );

    const result = rows[0];

    return {
      total_assignments: Number(result.total_assignments),
      pending_assignments: Number(result.pending_assignments),
      ongoing_assignments: Number(result.ongoing_assignments),
      completed_assignments: Number(result.completed_assignments),
    };
  }

  async findPendingNotices(
    divisionId: string,
    limit: number,
    cursor?: string,
  ): Promise<PaginatedResponse<DivisionPendingNoticeRecord>> {
    let cursorId: string | undefined;

    if (cursor) {
      let decoded: DivisionPendingNoticeCursor;

      try {
        decoded = decodeCursor<DivisionPendingNoticeCursor>(cursor);
      } catch {
        throw new BadRequestException("Invalid cursor for division pending notices");
      }

      if (!decoded || typeof decoded !== "object" || typeof decoded.id !== "string") {
        throw new BadRequestException("Invalid cursor for division pending notices");
      }

      cursorId = decoded.id;
    }

    const parameters: unknown[] = [
      divisionId,
      OfficeType.DIVISION,
      AssignmentStatus.PENDING,
    ];

    let cursorCondition = "";

    if (cursorId) {
      parameters.push(cursorId);

      const cursorParameter = parameters.length;

      cursorCondition = `
        AND (
          assignment.created_at,
          assignment.id
        ) > (
          (
            SELECT cursor_row.created_at
            FROM incoming_document_assignments cursor_row
            WHERE
              cursor_row.id = $${cursorParameter}::uuid
              AND cursor_row.division_id = $1
              AND cursor_row.office_type = $2
              AND cursor_row.status = $3
          ),
          $${cursorParameter}::uuid
        )
      `;
    }

    parameters.push(limit + 1);

    const limitParameter = parameters.length;

    const query = `
      SELECT
        assignment.id,
        incoming.subject,
        document_file.code,
        assignment.notice_of_action,
        assignment.created_at

      FROM incoming_document_assignments assignment

      INNER JOIN incoming_documents incoming
        ON incoming.id = assignment.incoming_document_id

      INNER JOIN document_files document_file
        ON document_file.id = incoming.document_file_id

      WHERE
        assignment.division_id = $1
        AND assignment.office_type = $2
        AND assignment.status = $3
        AND incoming.archived_at IS NULL

        ${cursorCondition}

      ORDER BY
        assignment.created_at ASC,
        assignment.id ASC

      LIMIT $${limitParameter}
    `;

    const records = await this.dataSource.query<DivisionPendingNoticeRecord[]>(
      query,
      parameters,
    );

    const hasNextPage = records.length > limit;

    if (hasNextPage) {
      records.pop();
    }

    const lastRecord = records.at(-1);

    const nextCursor =
      hasNextPage && lastRecord
        ? encodeCursor<DivisionPendingNoticeCursor>({
            id: lastRecord.id,
          })
        : null;

    return {
      data: records,
      nextCursor,
    };
  }
}
