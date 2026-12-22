import { Module } from "@nestjs/common";
import { DivisionDashboardController } from "./controler/division-dashboard-controller";
import { DivisionDashboardRepository } from "./repository/division-dashboard.repository";
import { DivisionDashboardService } from "./service/division-dashboard.service";

@Module({
  controllers: [DivisionDashboardController],
  providers: [DivisionDashboardService, DivisionDashboardRepository],
  exports: [DivisionDashboardService],
})
export class DivisionDashboardModule {}
