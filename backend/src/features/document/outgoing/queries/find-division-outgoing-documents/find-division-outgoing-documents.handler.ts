import { ForbiddenException, Injectable } from "@nestjs/common";
import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { PaginatedResponse } from "../../../../../common/pagination/paginated-response";
import { DivisionOutgoingDocumentResponseDto } from "../../dto/query/division-outgoing-document-response.dto";
import { OutgoingDocumentRoutingRepository } from "../../repository/outgoing-document-routing.repository";
import { FindDivisionOutgoingDocumentsQuery } from "./find-division-outgoing-documents.query";

@QueryHandler(FindDivisionOutgoingDocumentsQuery)
@Injectable()
export class FindDivisionOutgoingDocumentsHandler
  implements IQueryHandler<FindDivisionOutgoingDocumentsQuery>
{
  constructor(private readonly repository: OutgoingDocumentRoutingRepository) {}

  async execute(
    query: FindDivisionOutgoingDocumentsQuery,
  ): Promise<PaginatedResponse<DivisionOutgoingDocumentResponseDto>> {
    if (!query.division_id) {
      throw new ForbiddenException(
        "Only users assigned to a division can access this resource.",
      );
    }

    const result = await this.repository.findAllByDivision(
      query.division_id,
      query.filters,
    );

    return {
      data: result.data.map(
        (routing): DivisionOutgoingDocumentResponseDto => ({
          id: routing.outgoing_document.id,
          code: routing.outgoing_document.document_file.code,
          subject: routing.outgoing_document.subject,
          status: routing.outgoing_document.status,
          routed_at: routing.routed_at,
        }),
      ),
      nextCursor: result.nextCursor,
    };
  }
}
