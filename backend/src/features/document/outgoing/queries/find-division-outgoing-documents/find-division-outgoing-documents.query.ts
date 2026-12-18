import { FindDivisionOutgoingDocumentsQueryDto } from "../../dto/query/find-division-outgoing-documents-query.dto";

export class FindDivisionOutgoingDocumentsQuery {
  constructor(
    public readonly division_id: string | null,
    public readonly filters: FindDivisionOutgoingDocumentsQueryDto,
  ) {}
}
