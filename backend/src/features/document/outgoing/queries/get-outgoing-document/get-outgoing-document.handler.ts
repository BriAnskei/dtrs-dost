import { NotFoundException } from "@nestjs/common";
import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { OutgoingDocumentEntity } from "../../entities/outgoing-document-entity";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-document.read.repository";
import { GetOutgoingDocumentQuery } from "./get-outgoing-document.query";

@QueryHandler(GetOutgoingDocumentQuery)
export class GetOutgoingDocumentHandler
  implements IQueryHandler<GetOutgoingDocumentQuery>
{
  constructor(private readonly readRepository: OutgoingDocumentReadRepository) {}

  async execute(query: GetOutgoingDocumentQuery): Promise<OutgoingDocumentEntity> {
    const outgoingDocument = await this.readRepository.findById(query.id);

    if (!outgoingDocument) {
      throw new NotFoundException("Outgoing document not found");
    }

    return outgoingDocument;
  }
}
