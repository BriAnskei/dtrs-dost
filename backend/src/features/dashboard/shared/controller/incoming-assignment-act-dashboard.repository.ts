import { Controller, Get, Query } from "@nestjs/common";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DashboardDateFilterDto } from "../dto/dashboard-date-filter.dto";
import { GetIncomingAssignmentActDashboardDto } from "../dto/get-incoming-assignment-act-dashboard.dto";
import { AdminDashboardDivisionService } from "../services/admin-division-dashboard.service";
import { IncomingAssignmentActDashboardService } from "../services/incoming-assignment-act-dashboard.service";

@Roles(Role.SuperAdmin, Role.Admin)
@Controller("dashboard")
export class IncomingAssinmentActDashboardControler {
  constructor(
    private readonly incomingAssignmentActDashboard: IncomingAssignmentActDashboardService,
    private readonly divisionService: AdminDashboardDivisionService,
  ) {}

  @Get("assignments")
  async getAllAssignments(@Query() filters: GetIncomingAssignmentActDashboardDto) {
    return this.incomingAssignmentActDashboard.getAllAssignments(filters);
  }

  @Get("division/document-counts")
  async getDivisionDocumentCounts(@Query() query: DashboardDateFilterDto) {
    return this.divisionService.getDivisionDocumentCounts(query);
  }
}
