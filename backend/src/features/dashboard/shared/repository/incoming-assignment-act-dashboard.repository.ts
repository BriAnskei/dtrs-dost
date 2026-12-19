import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { decodeCursor, encodeCursor } from "../../../../common/pagination/cursor";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import {
  IncomingDocumentAssignmentEntity,
  OfficeType,
} from "../../../document/incoming/entities/incoming-document-assignment.entity";
import { AssignmentStatus } from "../../../document/incoming/enums/assignment-status.enum";
import { AssignmentSort } from "../../super-admin/enums/assignment-sort.enum";
import { SuperAdminDashboardAssignmentCursor } from "../../super-admin/types/super-admin-dashboar-assignment.type";
import { GetIncomingAssignmentActDashboardDto } from "../dto/get-incoming-assignment-act-dashboard.dto";

type AssignmentQueryBuilder = SelectQueryBuilder<IncomingDocumentAssignmentEntity>;

@Injectable()
export class IncomingAssignmentActDashboardRepository {
  constructor(
    @InjectRepository(IncomingDocumentAssignmentEntity)
    private readonly repository: Repository<IncomingDocumentAssignmentEntity>,
  ) {}

  async findAll(
    filters: GetIncomingAssignmentActDashboardDto,
  ): Promise<PaginatedResponse<IncomingDocumentAssignmentEntity>> {
    const { limit, officeType, statuses, cursor, sort = AssignmentSort.NEWEST } = filters;

    const queryBuilder = this.repository
      .createQueryBuilder("assignment")

      // Assignment creator
      .leftJoin("assignment.created_by", "createdBy")
      .addSelect(["createdBy.id", "createdBy.full_name", "createdBy.position"])

      .leftJoin("createdBy.role", "createdByRole")
      .addSelect(["createdByRole.id", "createdByRole.name"])

      // Division
      .leftJoin("assignment.division", "division")
      .addSelect(["division.id", "division.division_name"])

      // Action submitter
      .leftJoin("assignment.action_taken_by", "actionTakenBy")
      .addSelect([
        "actionTakenBy.id",
        "actionTakenBy.full_name",
        "actionTakenBy.position",
      ])

      .leftJoin("actionTakenBy.role", "actionTakenByRole")
      .addSelect(["actionTakenByRole.id", "actionTakenByRole.name"])

      // Incoming document
      .leftJoin("assignment.incoming_document", "incomingDocument")
      .addSelect([
        "incomingDocument.id",
        "incomingDocument.document_file_id",
        "incomingDocument.tracking_sequence",
        "incomingDocument.subject",
        "incomingDocument.document_from",
        "incomingDocument.recipient",
        "incomingDocument.date_received",
        "incomingDocument.status",
        "incomingDocument.created_at",
        "incomingDocument.archived_at",
      ])

      // Document file
      .leftJoin("incomingDocument.document_file", "documentFile")
      .addSelect(["documentFile.id", "documentFile.code", "documentFile.file_name"]);

    this.applyOfficeTypeFilter(queryBuilder, officeType);
    this.applyStatusFilter(queryBuilder, statuses);

    if (cursor) {
      this.applyCursor(queryBuilder, cursor, sort);
    }

    this.applySorting(queryBuilder, sort);

    const assignments = await queryBuilder.take(limit + 1).getMany();

    const hasNextPage = assignments.length > limit;

    if (hasNextPage) {
      assignments.pop();
    }

    const lastAssignment = assignments.at(-1);

    const nextCursor =
      hasNextPage && lastAssignment
        ? encodeCursor<SuperAdminDashboardAssignmentCursor>({
            id: lastAssignment.id,
            sort,
            sortValue: lastAssignment.created_at.toISOString(),
          })
        : null;

    return {
      data: assignments,
      nextCursor,
    };
  }

  private applyOfficeTypeFilter(
    queryBuilder: AssignmentQueryBuilder,
    officeType?: OfficeType,
  ): void {
    if (!officeType) {
      return;
    }

    queryBuilder.andWhere("assignment.office_type = :officeType", {
      officeType,
    });
  }

  private applyStatusFilter(
    queryBuilder: AssignmentQueryBuilder,
    statuses?: AssignmentStatus[],
  ): void {
    if (!statuses?.length) {
      return;
    }

    queryBuilder.andWhere("assignment.status IN (:...statuses)", {
      statuses,
    });
  }

  private applyCursor(
    queryBuilder: AssignmentQueryBuilder,
    cursor: string,
    sort: AssignmentSort,
  ): void {
    let decoded: SuperAdminDashboardAssignmentCursor;

    try {
      decoded = decodeCursor<SuperAdminDashboardAssignmentCursor>(cursor);
    } catch {
      throw new BadRequestException("Invalid cursor for dashboard assignments");
    }

    if (
      !decoded ||
      typeof decoded.id !== "string" ||
      decoded.sort !== sort ||
      typeof decoded.sortValue !== "string" ||
      !Number.isFinite(Date.parse(decoded.sortValue))
    ) {
      throw new BadRequestException("Invalid cursor for dashboard assignments");
    }

    switch (sort) {
      case AssignmentSort.NEWEST:
        this.applyAssignmentCursor(queryBuilder, decoded.id, "<");
        break;

      case AssignmentSort.OLDEST:
        this.applyAssignmentCursor(queryBuilder, decoded.id, ">");
        break;

      default:
        throw new BadRequestException("Unsupported sort order");
    }
  }

  private applyAssignmentCursor(
    queryBuilder: AssignmentQueryBuilder,
    cursorId: string,
    operator: "<" | ">",
  ): void {
    queryBuilder.andWhere(
      `(assignment.created_at, assignment.id) ${operator} (
        (
          SELECT cursor_row.created_at
          FROM incoming_document_assignments cursor_row
          WHERE cursor_row.id = CAST(:cursorId AS uuid)
        ),
        CAST(:cursorId AS uuid)
      )`,
      { cursorId },
    );
  }

  private applySorting(queryBuilder: AssignmentQueryBuilder, sort: AssignmentSort): void {
    switch (sort) {
      case AssignmentSort.NEWEST:
        queryBuilder
          .orderBy("assignment.created_at", "DESC")
          .addOrderBy("assignment.id", "DESC");
        break;

      case AssignmentSort.OLDEST:
        queryBuilder
          .orderBy("assignment.created_at", "ASC")
          .addOrderBy("assignment.id", "ASC");
        break;

      default:
        throw new BadRequestException("Unsupported sort order");
    }
  }
}
