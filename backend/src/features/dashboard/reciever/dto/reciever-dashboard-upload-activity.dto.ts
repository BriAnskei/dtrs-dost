import { IsEnum, IsOptional } from "class-validator";

export enum ReceiverDashboardUploadPeriod {
  THIS_WEEK = "THIS_WEEK",
  LAST_WEEK = "LAST_WEEK",
  THIS_MONTH = "THIS_MONTH",
}

export class ReceiverDashboardUploadActivityDto {
  @IsOptional()
  @IsEnum(ReceiverDashboardUploadPeriod)
  period?: ReceiverDashboardUploadPeriod;
}
