import { Module } from "@nestjs/common";
import { RecieverDashboardController } from "./controler/reciever-daahboard.controler";
import { RecieverDashboardRepository } from "./repository/reciever-dashboard.repository";
import { RecieverDashboardService } from "./services/reciever-dashboard.service";
import { ReceiverDashboardUploadActivityUsecase } from "./usecase/reciever-dashboard-upload-activity.usecase";

@Module({
  controllers: [RecieverDashboardController],
  providers: [
    RecieverDashboardService,
    ReceiverDashboardUploadActivityUsecase,
    RecieverDashboardRepository,
  ],
  exports: [RecieverDashboardService],
})
export class ReceiverDashboardModule {}
