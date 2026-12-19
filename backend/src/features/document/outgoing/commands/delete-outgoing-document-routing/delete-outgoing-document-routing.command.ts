export class DeleteOutgoingDocumentRoutingCommand {
  constructor(
    public readonly outgoingDocumentId: string,
    public readonly routingId: string,
  ) {}
}
