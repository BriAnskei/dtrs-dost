import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { NotificationController } from "./controller/notification.controler";
import { NotificationEntity } from "./entities/notification.entity";
import { NotificationOnReadEntity } from "./entities/notification-on-read.entity";
import { NotificationRepository } from "./repository/notification.repository";
import { AdminNotificationService } from "./services/admin-notification.service";
import { DivisionNotificationService } from "./services/division-notification.service";
import { UserNotificationService } from "./services/user-notification.service";
import { FindNotificationsUseCase } from "./usecase/find-notification-usecase";

@Module({
  imports: [TypeOrmModule.forFeature([NotificationEntity, NotificationOnReadEntity])],
  controllers: [NotificationController],
  providers: [
    NotificationRepository,

    AdminNotificationService,
    DivisionNotificationService,
    UserNotificationService,

    FindNotificationsUseCase,
  ],
  exports: [
    AdminNotificationService,
    DivisionNotificationService,
    UserNotificationService,
  ],
})
export class NotificationModule {}
