export class AssignOutgoingDocumentToDivisionCommand {
  constructor(
    public readonly outgoingDocumentId: string,
    public readonly divisionId: string,
    public readonly actorId: string,
  ) {}
}
