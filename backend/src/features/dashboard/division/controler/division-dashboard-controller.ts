import { Controller, Get, Query, Req } from "@nestjs/common";
import type { AuthenticatedRequest } from "../../../../auth/authentication/types/authenticated-request";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { FindPendingDivisionNoticesQueryDto } from "../dto/find-pendiong-=division-notices-query.dto";
import { GetDivisionDashboardAssignmentsDto } from "../dto/get-division-dashboard-assignment.dto";
import { DivisionDashboardService } from "../service/division-dashboard.service";
import { DivisionDashboardAssignmentUsecase } from "../usecase/get-division-assignments.usecase";

@Controller("division-dashboard")
@Roles(Role.Division)
export class DivisionDashboardController {
  constructor(
    private readonly divisionDashboardService: DivisionDashboardService,
    private readonly assignmentDashboardUsecase: DivisionDashboardAssignmentUsecase,
  ) {}

  @Get("summary")
  async getSummary(
    @Req() req: AuthenticatedRequest,
    @Query() query: DashboardDateFilterDto,
  ) {
    return this.divisionDashboardService.getSummary(req.user.division_id, query);
  }

  @Get("assignment-counts")
  async getAssignmentCounts(
    @Req() req: AuthenticatedRequest,
    @Query() query: DashboardDateFilterDto,
  ) {
    return this.divisionDashboardService.getAssignmentCounts(req.user.division_id, query);
  }

  @Get("pending-notices")
  async getPendingNotices(
    @Req() req: AuthenticatedRequest,
    @Query() query: FindPendingDivisionNoticesQueryDto,
  ) {
    const divisionId = req.user.division_id;

    return this.divisionDashboardService.getPendingNotices(divisionId, query);
  }

  @Get("assignments")
  async getAllAssignments(
    @Req() req: AuthenticatedRequest,
    @Query() filters: GetDivisionDashboardAssignmentsDto,
  ) {
    return this.assignmentDashboardUsecase.getAllAssignments(
      req.user.division_id,
      filters,
    );
  }
}
