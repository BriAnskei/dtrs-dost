import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
} from "@nestjs/common";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DeleteOutgoingDocumentCommand } from "../commands/delete-outgoing-document/delete-outgoing-document.command";

@Controller("outgoing-archived")
export class OutgoingDocumentController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(Role.Admin, Role.SuperAdmin)
  async delete(@Param("id", ParseUUIDPipe) id: string): Promise<void> {
    await this.commandBus.execute(new DeleteOutgoingDocumentCommand(id));
  }
}
