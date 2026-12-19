import { Controller, Get, Query } from "@nestjs/common";
import { Roles } from "../../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../../auth/authorization/enum/roles.enum";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { AdminDashboardDocumentService } from "../services/service-admin-document.service";

@Roles(Role.Admin, Role.SuperAdmin)
@Controller("admin/dashboard/documents")
export class AdminDashboardDocumentController {
  constructor(
    private readonly adminDashboardDocumentService: AdminDashboardDocumentService,
  ) {}

  @Get("counts")
  async getDocumentCounts(@Query() query: DashboardDateFilterDto) {
    return this.adminDashboardDocumentService.getDocumentCounts(
      query.startDate,
      query.endDate,
    );
  }

  @Get("status-counts")
  async getDocumentStatusCounts(@Query() query: DashboardDateFilterDto) {
    return this.adminDashboardDocumentService.getDocumentStatusCounts(
      query.startDate,
      query.endDate,
    );
  }
}
