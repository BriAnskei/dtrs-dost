export class GetDivisionOutgoingDocumentDetailsQuery {
  constructor(
    public readonly outgoingDocumentId: string,
    public readonly divisionId: string | null,
  ) {}
}
