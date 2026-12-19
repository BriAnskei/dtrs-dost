import { Module } from "@nestjs/common";
import { AdminDashboardDocumentController } from "./controller/admin-dashboard-document.controler";
import { AdminDashboardDocumentRepository } from "./repository/admin-dashboard-document.repository";
import { AdminDashboardDocumentService } from "./services/service-admin-document.service";

@Module({
  controllers: [AdminDashboardDocumentController],
  providers: [AdminDashboardDocumentService, AdminDashboardDocumentRepository],
})
export class AdminDashboardDocumentModule {}
