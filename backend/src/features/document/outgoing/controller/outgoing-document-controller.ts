import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from "@nestjs/common";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { Idempotent } from "@nestjs/idempotency";
import { FileInterceptor } from "@nestjs/platform-express";
import { create } from "content-disposition";
import { memoryStorage } from "multer";
import type { AuthenticatedRequest } from "../../../../auth/authentication/types/authenticated-request";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { ParsePdfFilePipe } from "../../../../common/pipes/parse-pdf-file-pipe";
import { ArchiveOutgoingDocumentCommand } from "../commands/archive-outgoing-document/archive-outgoing-document.command";
import { AssignOutgoingDocumentToDivisionCommand } from "../commands/assign-outgoing-document-to-division/assign-outgoing-document-to-division.command";
import { CreateOutgoingDocumentCommand } from "../commands/create-outgoing-document/create-outgoing-document.command";
import { DeleteOutgoingDocumentRoutingCommand } from "../commands/delete-outgoing-document-routing/delete-outgoing-document-routing.command";
import { UpdateOutgoingDocumentStatusCommand } from "../commands/update-outgoing-document-status/update-outgoing-document-status.command";
import { AssignOutgoingDocumentToDivisionDto } from "../dto/assign-outgoing-document-to-division.dto";
import { UpdateOutgoingDocumentStatusDto } from "../dto/command/update-outgoing-document-status.dto";
import { CreateOutgoingDocumentDto } from "../dto/create-outgoing-document-dto";
import { FindOutgoingDocumentsQueryDto } from "../dto/find-outgoing-documents-query.dto";
import { FindDivisionOutgoingDocumentsQueryDto } from "../dto/query/find-division-outgoing-documents-query.dto";
import { OutgoingDocumentEntity } from "../entities/outgoing-document-entity";
import { FindDivisionOutgoingDocumentsQuery } from "../queries/find-division-outgoing-documents/find-division-outgoing-documents.query";
import { FindOutgoingDocumentsQuery } from "../queries/find-outgoing-documents/find-outgoing-documents.query";
import { GetDivisionOutgoingDocumentDetailsHandler } from "../queries/get-division-outgoing-document-detials/get-division-outgoing-document-detials.handler";
import { GetDivisionOutgoingDocumentDetailsQuery } from "../queries/get-division-outgoing-document-detials/get-division-outgoing-document-detials.query";
import { GetOutgoingDocumentQuery } from "../queries/get-outgoing-document/get-outgoing-document.query";
import { GetOutgoingDocumentFileStreamQuery } from "../queries/get-outgoing-document-file-stream/get-outgoing-document-file-stream.query";
import { GetOutgoingDocumentRoutedDivisionsQuery } from "../queries/get-outgoing-document-routed-divisions/get-outgoing-document-routed-divisions.handler";
import { OutgoingDocumentRoutedDivisionResult } from "../queries/get-outgoing-document-routed-divisions/get-outgoing-document-routed-divisions.query";

@Controller("outgoing-documents")
export class OutgoingDocumentController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @Roles(Role.Admin, Role.SuperAdmin)
  @Idempotent({
    required: true,
    ttl: "24h",
    lockTtl: "30s",
  })
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  async create(
    @UploadedFile(ParsePdfFilePipe) file: Express.Multer.File,
    @Body() dto: CreateOutgoingDocumentDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commandBus.execute(
      new CreateOutgoingDocumentCommand(dto, file, req.user.id),
    );
  }

  @Get()
  @Roles(Role.SuperAdmin, Role.Admin)
  findAll(@Query() query: FindOutgoingDocumentsQueryDto) {
    return this.queryBus.execute(new FindOutgoingDocumentsQuery(query));
  }

  @Get("division")
  @Roles(Role.Division)
  findAllByDivision(
    @Req() req: AuthenticatedRequest,
    @Query() query: FindDivisionOutgoingDocumentsQueryDto,
  ) {
    return this.queryBus.execute(
      new FindDivisionOutgoingDocumentsQuery(req.user.division_id, query),
    );
  }

  @Get("division/:outgoingDocumentId")
  @Roles(Role.Division)
  async getDivisionOutgoingDocumentDetails(
    @Param("outgoingDocumentId", ParseUUIDPipe) outgoingDocumentId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.queryBus.execute(
      new GetDivisionOutgoingDocumentDetailsQuery(
        outgoingDocumentId,
        req.user.division_id,
      ),
    );
  }

  @Get(":id")
  @Roles(Role.SuperAdmin, Role.Admin, Role.Division)
  async findOne(
    @Param("id", new ParseUUIDPipe()) id: string,
  ): Promise<OutgoingDocumentEntity> {
    return this.queryBus.execute(new GetOutgoingDocumentQuery(id));
  }

  @Get(":id/file")
  @Roles(Role.SuperAdmin, Role.Admin, Role.Division)
  async file(@Param("id", ParseUUIDPipe) id: string) {
    const { stream, filename } = await this.queryBus.execute(
      new GetOutgoingDocumentFileStreamQuery(id),
    );

    return new StreamableFile(stream, {
      type: "application/pdf",
      disposition: create(filename, { type: "inline" }),
    });
  }

  @Get(":outgoingDocumentId/routings")
  @Roles(Role.Admin, Role.SuperAdmin)
  async getRoutedDivisions(
    @Param("outgoingDocumentId", ParseUUIDPipe) outgoingDocumentId: string,
  ): Promise<OutgoingDocumentRoutedDivisionResult[]> {
    return this.queryBus.execute(
      new GetOutgoingDocumentRoutedDivisionsQuery(outgoingDocumentId),
    );
  }

  @Patch(":id/status")
  @Roles(Role.SuperAdmin, Role.Admin)
  async updateStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateOutgoingDocumentStatusDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new UpdateOutgoingDocumentStatusCommand(
        id,
        dto.status,
        req.user.id,
        dto.received_by,
        dto.date_received,
      ),
    );
  }

  @Post(":outgoingDocumentId/routings")
  @Roles(Role.SuperAdmin, Role.Admin)
  async assignToDivision(
    @Param("outgoingDocumentId", ParseUUIDPipe) outgoingDocumentId: string,
    @Body() dto: AssignOutgoingDocumentToDivisionDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.commandBus.execute(
      new AssignOutgoingDocumentToDivisionCommand(
        outgoingDocumentId,
        dto.divisionId,
        req.user.id,
      ),
    );
  }

  @Delete(":outgoingDocumentId/routings/:routingId")
  @Roles(Role.SuperAdmin, Role.Admin)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRouting(
    @Param("outgoingDocumentId", ParseUUIDPipe)
    outgoingDocumentId: string,

    @Param("routingId", ParseUUIDPipe)
    routingId: string,
  ): Promise<void> {
    await this.commandBus.execute(
      new DeleteOutgoingDocumentRoutingCommand(outgoingDocumentId, routingId),
    );
  }

  @Patch(":id/archive")
  @Roles(Role.Admin, Role.SuperAdmin)
  async archive(
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<void> {
    await this.commandBus.execute(new ArchiveOutgoingDocumentCommand(id, req.user.id));
  }
}
