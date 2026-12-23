import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { IncomingDocumentAssignmentEntity } from "../../document/incoming/entities/incoming-document-assignment.entity";
import { DivisionDashboardController } from "./controler/division-dashboard-controller";
import { DivisionDashboardRepository } from "./repository/division-dashboard.repository";
import { DivisionDashboardAssignmentRepository } from "./repository/division-dashboard-assignment.repository";
import { DivisionDashboardService } from "./service/division-dashboard.service";
import { DivisionDashboardAssignmentUsecase } from "./usecase/get-division-assignments.usecase";

@Module({
  imports: [TypeOrmModule.forFeature([IncomingDocumentAssignmentEntity])],
  controllers: [DivisionDashboardController],
  providers: [
    DivisionDashboardAssignmentUsecase,
    DivisionDashboardService,
    DivisionDashboardRepository,
    DivisionDashboardAssignmentRepository,
  ],
  exports: [DivisionDashboardService],
})
export class DivisionDashboardModule {}
