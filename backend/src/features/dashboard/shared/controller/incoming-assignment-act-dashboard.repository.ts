import { Controller, Get, Query } from "@nestjs/common";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { GetIncomingAssignmentActDashboardDto } from "../dto/get-incoming-assignment-act-dashboard.dto";
import { IncomingAssignmentActDashboardService } from "../services/incoming-assignment-act-dashboard.service";

@Roles(Role.SuperAdmin, Role.Admin)
@Controller("dashboard")
export class IncomingAssinmentActDashboardControler {
  constructor(
    private readonly incomingAssignmentActDashboard: IncomingAssignmentActDashboardService,
  ) {}

  @Get("assignments")
  async getAllAssignments(@Query() filters: GetIncomingAssignmentActDashboardDto) {
    return this.incomingAssignmentActDashboard.getAllAssignments(filters);
  }
}
