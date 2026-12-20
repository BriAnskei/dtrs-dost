import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { OutgoingDocumentDetailsDto } from "../../dto/query/outgoing-document-detials-dto";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
import { GetDivisionOutgoingDocumentDetailsQuery } from "./get-division-outgoing-document-detials.query";

@QueryHandler(GetDivisionOutgoingDocumentDetailsQuery)
export class GetDivisionOutgoingDocumentDetailsHandler
  implements IQueryHandler<GetDivisionOutgoingDocumentDetailsQuery>
{
  constructor(private readonly repository: OutgoingDocumentReadRepository) {}

  async execute(
    query: GetDivisionOutgoingDocumentDetailsQuery,
  ): Promise<OutgoingDocumentDetailsDto> {
    const { outgoingDocumentId, divisionId } = query;

    if (!divisionId) {
      throw new ForbiddenException("Division access is not associated with this user.");
    }

    const document = await this.repository.findDetailsByDivision(
      outgoingDocumentId,
      divisionId,
    );

    if (!document) {
      throw new NotFoundException("Outgoing document not found.");
    }

    return document;
  }
}
