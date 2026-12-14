import { Injectable } from "@nestjs/common";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import { IncomingDocumentAssignmentEntity } from "../../../document/incoming/entities/incoming-document-assignment.entity";
import {
  DashboardAssignmentUser,
  SuperAdminDashboardAssignmentResponse,
} from "../../super-admin/types/super-admin-dashboard-assignment-response.type";
import { GetIncomingAssignmentActDashboardDto } from "../dto/get-incoming-assignment-act-dashboard.dto";
import { IncomingAssignmentActDashboardRepository } from "../repository/incoming-assignment-act-dashboard.repository";

@Injectable()
export class IncomingAssignmentActDashboardService {
  constructor(
    private readonly assignmentRepository: IncomingAssignmentActDashboardRepository,
  ) {}

  async getAllAssignments(
    filters: GetIncomingAssignmentActDashboardDto,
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
