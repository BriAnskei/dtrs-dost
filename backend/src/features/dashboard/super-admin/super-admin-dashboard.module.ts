import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { IncomingDocumentAssignmentEntity } from "../../document/incoming/entities/incoming-document-assignment.entity";
import { IncomingDocumentEntity } from "../../document/incoming/entities/incoming-document-entity";
import { OutgoingDocumentEntity } from "../../document/outgoing/entities/outgoing-document-entity";
import { DivisionEntity } from "../../user/entities/division.entity";
import { UserEntity } from "../../user/entities/user.entity";
import { IncomingAssinmentActDashboardControler } from "../shared/controller/incoming-assignment-act-dashboard.repository";
import { AdminDashboardDivisionRepository } from "../shared/repository/admin-division-dashboard-repository";
import { IncomingAssignmentActDashboardRepository } from "../shared/repository/incoming-assignment-act-dashboard.repository";
import { AdminDashboardDivisionService } from "../shared/services/admin-division-dashboard.service";
import { IncomingAssignmentActDashboardService } from "../shared/services/incoming-assignment-act-dashboard.service";
import { SuperAdminDashboardController } from "./controler/super-admin.dashboard.controler";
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
  controllers: [SuperAdminDashboardController, IncomingAssinmentActDashboardControler],
  providers: [
    UserDashboardRepository,
    IncomingAssignmentActDashboardRepository,
    SuperAdminDashboardDocumentRepository,
    IncomingAssignmentActDashboardRepository,
    AdminDashboardDivisionRepository,

    SuperAdminDashboardDocumentService,
    UserDashboardService,
    IncomingAssignmentActDashboardService,
    AdminDashboardDivisionService,
  ],
})
export class SuperAdminDashboardModule {}
