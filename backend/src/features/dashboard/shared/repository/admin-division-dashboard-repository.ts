import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

export interface DivisionDocumentCountResult {
  division_id: string;
  division_name: string;
  total_routed: number;
  total_assignments: number;
  pending: number;
  ongoing: number;
  complete: number;
}

interface DivisionDocumentCountRaw {
  division_id: string;
  division_name: string;
  total_routed: string | number;
  total_assignments: string | number;
  pending: string | number;
  ongoing: string | number;
  complete: string | number;
}

@Injectable()
export class AdminDashboardDivisionRepository {
  constructor(private readonly dataSource: DataSource) {}

  async getDivisionDocumentCounts(
    startDate: string,
    endDate: string,
  ): Promise<DivisionDocumentCountResult[]> {
    const query = `
      WITH date_bounds AS (
        SELECT
          ($1::date::timestamp AT TIME ZONE 'Asia/Manila') AS start_at,
          (($2::date + 1)::timestamp AT TIME ZONE 'Asia/Manila') AS end_at
      ),

      routing_counts AS (
        SELECT
          routing.division_id,
          COUNT(DISTINCT routing.incoming_document_id) AS total_routed
        FROM incoming_document_routings routing
        INNER JOIN incoming_documents incoming
          ON incoming.id = routing.incoming_document_id
        CROSS JOIN date_bounds bounds
        WHERE
          incoming.archived_at IS NULL
          AND routing.routed_at >= bounds.start_at
          AND routing.routed_at < bounds.end_at
        GROUP BY routing.division_id
      ),

      assignment_counts AS (
        SELECT
          assignment.division_id,
          COUNT(*) AS total_assignments,
          COUNT(*) FILTER (
            WHERE assignment.status = 'PENDING'
          ) AS pending,
          COUNT(*) FILTER (
            WHERE assignment.status = 'ONGOING'
          ) AS ongoing,
          COUNT(*) FILTER (
            WHERE assignment.status = 'COMPLETE'
          ) AS complete
        FROM incoming_document_assignments assignment
        INNER JOIN incoming_documents incoming
          ON incoming.id = assignment.incoming_document_id
        CROSS JOIN date_bounds bounds
        WHERE
          assignment.division_id IS NOT NULL
          AND incoming.archived_at IS NULL
          AND assignment.created_at >= bounds.start_at
          AND assignment.created_at < bounds.end_at
        GROUP BY assignment.division_id
      )

      SELECT
        division.id AS division_id,
        division.division_name,

        COALESCE(routing.total_routed, 0) AS total_routed,

        COALESCE(assignments.total_assignments, 0)
          AS total_assignments,

        COALESCE(assignments.pending, 0) AS pending,
        COALESCE(assignments.ongoing, 0) AS ongoing,
        COALESCE(assignments.complete, 0) AS complete

      FROM divisions division

      LEFT JOIN routing_counts routing
        ON routing.division_id = division.id

      LEFT JOIN assignment_counts assignments
        ON assignments.division_id = division.id

      ORDER BY division.division_name ASC;
    `;

    const results: DivisionDocumentCountRaw[] = await this.dataSource.query(query, [
      startDate,
      endDate,
    ]);

    return results.map((row) => ({
      division_id: row.division_id,
      division_name: row.division_name,
      total_routed: Number(row.total_routed),
      total_assignments: Number(row.total_assignments),
      pending: Number(row.pending),
      ongoing: Number(row.ongoing),
      complete: Number(row.complete),
    }));
  }
}
