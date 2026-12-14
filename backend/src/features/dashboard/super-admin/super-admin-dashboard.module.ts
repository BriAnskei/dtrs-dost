import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { IncomingDocumentAssignmentEntity } from "../../document/incoming/entities/incoming-document-assignment.entity";
import { IncomingDocumentEntity } from "../../document/incoming/entities/incoming-document-entity";
import { OutgoingDocumentEntity } from "../../document/outgoing/entities/outgoing-document-entity";
import { DivisionEntity } from "../../user/entities/division.entity";
import { UserEntity } from "../../user/entities/user.entity";
import { SuperAdminDashboardController } from "./controler/super-admin.dashboard.controler";
import { SuperAdminDashboardAssignmentRepository } from "./repository/super-admin-dashboard-assignment.repository";
import { SuperAdminDashboardDocumentRepository } from "./repository/super-admin-dashboard-document.repository";
import { UserDashboardRepository } from "./repository/user-dashboard.repository";
import { SuperAdminDashboardDocumentService } from "./services/super-admin-dashboard-document.service";
import { UserDashboardService } from "./services/user-dashboard.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      DivisionEntity,
      IncomingDocumentEntity,
      OutgoingDocumentEntity,
      IncomingDocumentAssignmentEntity,
    ]),
  ],
  controllers: [SuperAdminDashboardController],
  providers: [
    UserDashboardRepository,
    SuperAdminDashboardAssignmentRepository,
    SuperAdminDashboardDocumentRepository,

    SuperAdminDashboardDocumentService,
    UserDashboardService,
  ],
})
export class SuperAdminDashboardModule {}
