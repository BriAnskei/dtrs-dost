import { Transform, Type } from "class-transformer";
import { IsArray, IsEnum, IsInt, IsOptional, Max, Min } from "class-validator";
import { IsValidCursor } from "../../../../common/validators/is-valid-curoser.decorator";
import { OfficeType } from "../../../document/incoming/entities/incoming-document-assignment.entity";
import { AssignmentStatus } from "../../../document/incoming/enums/assignment-status.enum";
import { AssignmentSort } from "../../super-admin/enums/assignment-sort.enum";

export class GetIncomingAssignmentActDashboardDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @IsOptional()
  @IsEnum(OfficeType)
  officeType?: OfficeType;

  @IsOptional()
  @Transform(({ value }) =>
    value ? (Array.isArray(value) ? value : String(value).split(",")) : undefined,
  )
  @IsArray()
  @IsEnum(AssignmentStatus, { each: true })
  statuses?: AssignmentStatus[];

  @IsOptional()
  @IsValidCursor()
  cursor?: string;

  @IsOptional()
  @IsEnum(AssignmentSort)
  sort: AssignmentSort = AssignmentSort.NEWEST;
}
