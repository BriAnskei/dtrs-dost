import { Injectable, NotFoundException } from "@nestjs/common";
import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { OutgoingDocumentRoutingRepository } from "../../repository/outgoing-document-routing.repository";
import { OutgoingDocumentReadRepository } from "../../repository/outgoing-documents.read.repository";
import { GetOutgoingDocumentRoutedDivisionsQuery } from "./get-outgoing-document-routed-divisions.handler";

export interface OutgoingDocumentRoutedDivisionResult {
  id: string;
  division_id: string;
  division_name: string;
  routed_at: Date;
}

@QueryHandler(GetOutgoingDocumentRoutedDivisionsQuery)
@Injectable()
export class GetOutgoingDocumentRoutedDivisionsHandler
  implements IQueryHandler<GetOutgoingDocumentRoutedDivisionsQuery>
{
  constructor(
    private readonly outgoingDocumentReadRepository: OutgoingDocumentReadRepository,
    private readonly outgoingDocumentRoutingRepository: OutgoingDocumentRoutingRepository,
  ) {}

  async execute(
    query: GetOutgoingDocumentRoutedDivisionsQuery,
  ): Promise<OutgoingDocumentRoutedDivisionResult[]> {
    const { outgoingDocumentId } = query;

    const outgoingDocument =
      await this.outgoingDocumentReadRepository.findById(outgoingDocumentId);

    if (!outgoingDocument) {
      throw new NotFoundException("Outgoing document not found.");
    }

    const routings =
      await this.outgoingDocumentRoutingRepository.findAllByOutgoingDocumentId(
        outgoingDocumentId,
      );

    return routings.map((routing) => ({
      id: routing.id,
      division_id: routing.division_id,
      division_name: routing.division.division_name,
      routed_at: routing.routed_at,
    }));
  }
}
