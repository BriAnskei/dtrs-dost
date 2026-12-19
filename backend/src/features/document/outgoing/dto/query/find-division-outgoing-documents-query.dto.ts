import { Type } from "class-transformer";
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from "class-validator";
import { IsValidCursor } from "../../../../../common/validators/is-valid-curoser.decorator";
import { OutgoingDocumentStatus } from "../../entities/outgoing-document-entity";
import { DivisionOutgoingDocumentSortOrder } from "../../enums/division-outgoing-document-sort-order.enum";

export class FindDivisionOutgoingDocumentsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 20;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  search?: string;

  @IsOptional()
  @IsEnum(OutgoingDocumentStatus)
  status?: OutgoingDocumentStatus;

  @IsOptional()
  @IsDateString({ strict: true })
  startDate?: string;

  @IsOptional()
  @IsDateString({ strict: true })
  endDate?: string;

  @IsOptional()
  @IsEnum(DivisionOutgoingDocumentSortOrder)
  sort: DivisionOutgoingDocumentSortOrder =
    DivisionOutgoingDocumentSortOrder.NewestRouted;

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  @IsValidCursor()
  cursor?: string;
}
