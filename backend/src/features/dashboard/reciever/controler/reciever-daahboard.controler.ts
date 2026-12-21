import { Controller, Get, Query, Req } from "@nestjs/common";
import type { AuthenticatedRequest } from "../../../../auth/authentication/types/authenticated-request";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { ReceiverDashboardUploadActivityDto } from "../dto/reciever-dashboard-upload-activity.dto";
import { RecieverDashboardService } from "../services/reciever-dashboard.service";
import { ReceiverDashboardUploadActivityUsecase } from "../usecase/reciever-dashboard-upload-activity.usecase";

@Controller("receiver/dashboard")
@Roles(Role.ReceiverOfficer)
export class RecieverDashboardController {
  constructor(
    private readonly service: RecieverDashboardService,
    private readonly weeklyActivityUsecase: ReceiverDashboardUploadActivityUsecase,
  ) {}

  @Get("statistics")
  async getQueueStatistics(
    @Query() query: DashboardDateFilterDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.service.getQueueStatistics(req.user.id, query);
  }

  @Get("upload-activity")
  async getUploadActivity(
    @Req() request: AuthenticatedRequest,
    @Query() query: ReceiverDashboardUploadActivityDto,
  ) {
    return this.weeklyActivityUsecase.getUploadActivity(request.user.id, query);
  }
}
