import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import {
  ExtractedQueueCountRawResult,
  ReceiverDashboardExtractedQueueCountResult,
} from "../types/reciever-dashboard-extracted-queue-counts.types";
import {
  UploadActivityBucket,
  UploadActivityRawResult,
  UploadActivityResult,
} from "../types/reciever-dashboard-upload-activity.types";

@Injectable()
export class RecieverDashboardRepository {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getQueueStatistics(
    receiverId: string,
    startDate: string,
    endDate: string,
  ): Promise<ReceiverDashboardExtractedQueueCountResult> {
    const query = `
      SELECT
        COUNT(*) AS total_queues,

        COUNT(*) FILTER (
          WHERE edq.status = 'PENDING'
        ) AS pending_queues,

        COUNT(*) FILTER (
          WHERE edq.status = 'APPROVED'
        ) AS approved_queues,

        COUNT(*) FILTER (
          WHERE edq.status = 'INVALIDATED'
        ) AS invalidated_queues

      FROM extracted_document_queues edq

      INNER JOIN document_files df
        ON df.id = edq.document_file_id

      WHERE df.uploader_id = $1

        AND edq.created_at >= (
          CAST($2 AS date)::timestamp
          AT TIME ZONE 'Asia/Manila'
        )

        AND edq.created_at < (
          (CAST($3 AS date) + 1)::timestamp
          AT TIME ZONE 'Asia/Manila'
        )
    `;

    const [result] = await this.dataSource.query<ExtractedQueueCountRawResult[]>(query, [
      receiverId,
      startDate,
      endDate,
    ]);

    return {
      totalQueues: Number(result.total_queues),
      pendingQueues: Number(result.pending_queues),
      approvedQueues: Number(result.approved_queues),
      invalidatedQueues: Number(result.invalidated_queues),
    };
  }

  async getUploadActivity(
    receiverId: string,
    buckets: UploadActivityBucket[],
  ): Promise<UploadActivityResult[]> {
    if (buckets.length === 0) {
      return [];
    }

    const startDates = buckets.map((bucket) => bucket.startDate);
    const endDates = buckets.map((bucket) => bucket.endDate);
    const labels = buckets.map((bucket) => bucket.label);

    const query = `
      WITH buckets AS (
        SELECT *
        FROM unnest(
          $2::date[],
          $3::date[],
          $4::text[]
        ) AS b(start_date, end_date, label)
      )

      SELECT
        b.label,
        b.start_date::text AS start_date,
        b.end_date::text AS end_date,
        COUNT(edq.id) AS total_uploads

      FROM buckets b

      LEFT JOIN document_files df
        ON df.uploader_id = $1

      LEFT JOIN extracted_document_queues edq
        ON edq.document_file_id = df.id

        AND edq.created_at >= (
          b.start_date::timestamp
          AT TIME ZONE 'Asia/Manila'
        )

        AND edq.created_at < (
          (b.end_date + 1)::timestamp
          AT TIME ZONE 'Asia/Manila'
        )

      GROUP BY
        b.start_date,
        b.end_date,
        b.label

      ORDER BY b.start_date ASC
    `;

    const results = await this.dataSource.query<UploadActivityRawResult[]>(query, [
      receiverId,
      startDates,
      endDates,
      labels,
    ]);

    return results.map((result) => ({
      label: result.label,
      startDate: result.start_date,
      endDate: result.end_date,
      totalUploads: Number(result.total_uploads),
    }));
  }
}
