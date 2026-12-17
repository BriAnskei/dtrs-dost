import { IsUUID } from "class-validator";

export class AssignOutgoingDocumentToDivisionDto {
  @IsUUID()
  divisionId!: string;
}
