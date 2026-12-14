import { BadRequestException, Injectable } from "@nestjs/common";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import { IncomingDocumentAssignmentEntity } from "../../../document/incoming/entities/incoming-document-assignment.entity";
import { DashboardDateFilterDto } from "../../dto/dashboard-date-filter.dto";
import { GetSuperAdminDashboardAssignmentsDto } from "../dto/get-super-admin-dashboard-assignments.dto";
import { SuperAdminDashboardAssignmentRepository } from "../repository/super-admin-dashboard-assignment.repository";
import { SuperAdminDashboardDocumentRepository } from "../repository/super-admin-dashboard-document.repository";
import { DashboardDocumentStatistics } from "../types/incoming-dashboard-statistics.type";
import {
  DashboardAssignmentUser,
  SuperAdminDashboardAssignmentResponse,
} from "../types/super-admin-dashboard-assignment-response.type";
import { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.types";

@Injectable()
export class SuperAdminDashboardDocumentService {
  private static readonly MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  constructor(
    private readonly documentRepository: SuperAdminDashboardDocumentRepository,
    private readonly assignmentRepository: SuperAdminDashboardAssignmentRepository,
  ) {}

  async getDocumentStatistics(
    query: DashboardDateFilterDto,
  ): Promise<DashboardDocumentStatistics> {
    const { startDate, endDate } = query;

    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestException("startDate must not be later than endDate");
    }

    const counts = await this.documentRepository.getDocumentCounts(startDate, endDate);

    const incomingDocuments = counts.incomingActiveCount;
    const outgoingDocuments = counts.outgoingActiveCount;

    return {
      totalDocuments: incomingDocuments + outgoingDocuments,
      incomingDocuments,
      outgoingDocuments,
      archivedDocuments: counts.incomingArchivedCount + counts.outgoingArchivedCount,
    };
  }

  async getMonthlyDocumentCounts(): Promise<SuperAdminDashboardMonthlyDocumentCountResult> {
    const result = await this.documentRepository.getMonthlyDocumentCounts();

    return {
      year: result.year,
      monthlyCounts: result.monthlyCounts.map((item) => {
        const incomingCount = Number(item.incoming_count);
        const outgoingCount = Number(item.outgoing_count);

        return {
          month: item.month,
          monthName: SuperAdminDashboardDocumentService.MONTH_NAMES[item.month - 1],
          totalCount: incomingCount + outgoingCount,
          incomingCount,
          outgoingCount,
        };
      }),
    };
  }

  async getAllAssignments(
    filters: GetSuperAdminDashboardAssignmentsDto,
  ): Promise<PaginatedResponse<SuperAdminDashboardAssignmentResponse>> {
    const result = await this.assignmentRepository.findAll(filters);

    return {
      data: result.data.map((assignment) => this.toDto(assignment)),
      nextCursor: result.nextCursor,
    };
  }

  private toDto(
    assignment: IncomingDocumentAssignmentEntity,
  ): SuperAdminDashboardAssignmentResponse {
    const incomingDocument = assignment.incoming_document;

    return {
      id: assignment.id,
      office_type: assignment.office_type,
      status: assignment.status,

      notice_of_action: assignment.notice_of_action,
      notice_description: assignment.notice_description,

      created_at: assignment.created_at,

      created_by: assignment.created_by ? this.toUserDto(assignment.created_by) : null,

      division: assignment.division
        ? {
            id: assignment.division.id,
            division_name: assignment.division.division_name,
          }
        : null,

      action_taken:
        assignment.action_taken && assignment.action_taken_at
          ? {
              description: assignment.action_taken,
              submitted_at: assignment.action_taken_at,
              submitted_by: assignment.action_taken_by
                ? this.toUserDto(assignment.action_taken_by)
                : null,
            }
          : null,

      incoming_document: {
        id: incomingDocument.id,
        tracking_sequence: incomingDocument.tracking_sequence,
        subject: incomingDocument.subject,
        document_from: incomingDocument.document_from,
        recipient: incomingDocument.recipient,
        date_received: incomingDocument.date_received,
        status: incomingDocument.status,
        created_at: incomingDocument.created_at,
        archived_at: incomingDocument.archived_at,

        document_file: incomingDocument.document_file
          ? {
              id: incomingDocument.document_file.id,
              code: incomingDocument.document_file.code,
              file_name: incomingDocument.document_file.file_name,
            }
          : null,
      },
    };
  }

  private toUserDto(user: {
    id: string;
    full_name: string;
    position: string | null;
    role: { name: string } | null;
  }): DashboardAssignmentUser {
    return {
      id: user.id,
      full_name: user.full_name,
      position: user.position,
      role: user.role?.name ?? "Unknown",
    };
  }
}
