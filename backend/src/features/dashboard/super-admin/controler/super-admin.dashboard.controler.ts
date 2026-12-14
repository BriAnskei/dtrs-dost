import { Controller, Get, Query } from "@nestjs/common";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DashboardDateFilterDto } from "../../dto/dashboard-date-filter.dto";
import { GetSuperAdminDashboardAssignmentsDto } from "../dto/get-super-admin-dashboard-assignments.dto";
import { SuperAdminDashboardDocumentService } from "../services/super-admin-dashboard-document.service";
import { UserDashboardService } from "../services/user-dashboard.service";
import { DashboardDocumentStatistics } from "../types/incoming-dashboard-statistics.type";
import { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.types";

@Roles(Role.SuperAdmin)
@Controller("dashboard/sp")
export class SuperAdminDashboardController {
  constructor(
    private readonly userDashboardService: UserDashboardService,
    private readonly dashboardDocumentService: SuperAdminDashboardDocumentService,
  ) {}

  @Get("users/statistics")
  async getUserStatistics() {
    return this.userDashboardService.getUserStatistics();
  }

  @Get("users/by-role")
  async getUserCountsByRole() {
    return this.userDashboardService.getUserCountsByRole();
  }

  @Get("documents/statistics")
  async getDocumentStatistics(
    @Query() query: DashboardDateFilterDto,
  ): Promise<DashboardDocumentStatistics> {
    return this.dashboardDocumentService.getDocumentStatistics(query);
  }

  @Get("documents/monthly-statistics")
  async getMonthlyDocumentCounts(): Promise<SuperAdminDashboardMonthlyDocumentCountResult> {
    return this.dashboardDocumentService.getMonthlyDocumentCounts();
  }

  @Get("assignments")
  async getAllAssignments(@Query() filters: GetSuperAdminDashboardAssignmentsDto) {
    return this.dashboardDocumentService.getAllAssignments(filters);
  }
}
