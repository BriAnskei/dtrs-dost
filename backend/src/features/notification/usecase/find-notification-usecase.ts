import { ForbiddenException, Injectable } from "@nestjs/common";
import { Role } from "../../../auth/authorization/enum/roles.enum";
import { PaginatedResponse } from "../../../common/pagination/paginated-response";
import { FindNotificationsQueryDto } from "../dto/find-notification-query.dto";
import { NotificationResponseDto } from "../dto/notification-response.dto";
import { NotificationEntity } from "../entities/notification.entity";
import { NotificationAudience } from "../enum/notification.enum";
import { NotificationRepository } from "../repository/notification.repository";
import { NotificationFetchScope } from "../types/notification-fetcher.type";

export interface NotificationAuthenticatedUser {
  id: string;
  role: Role;
  division_id?: string | null;
}

@Injectable()
export class FindNotificationsUseCase {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  async execute(
    query: FindNotificationsQueryDto,
    user: NotificationAuthenticatedUser,
  ): Promise<PaginatedResponse<NotificationResponseDto>> {
    const scope = this.getFetchScope(user);

    const { data, nextCursor } = await this.notificationRepository.findAll(query, scope);

    return {
      data: data.map((notification) => this.toDto(notification)),
      nextCursor,
    };
  }

  private getFetchScope(user: NotificationAuthenticatedUser): NotificationFetchScope {
    const audiences: NotificationFetchScope["audiences"] = [];

    // Every authenticated user can receive personal notifications.
    audiences.push({
      audience: NotificationAudience.USER,
      receiverId: user.id,
    });

    switch (user.role) {
      case Role.SuperAdmin:
      case Role.Admin:
        audiences.push({
          audience: NotificationAudience.ADMIN_AND_SUPER_ADMIN,
        });
        break;

      case Role.Division:
        if (!user.division_id) {
          throw new ForbiddenException("Your account is not associated with a division.");
        }

        audiences.push({
          audience: NotificationAudience.DIVISION,
          divisionId: user.division_id,
        });
        break;

      case Role.ReceiverOfficer:
        // Receiver officers only receive their personal notifications.
        break;

      default:
        throw new ForbiddenException("You are not allowed to access notifications.");
    }

    return {
      userId: user.id,
      audiences,
    };
  }

  private toDto(notification: NotificationEntity): NotificationResponseDto {
    const dto = new NotificationResponseDto();

    const readRecord = notification.reads?.[0] ?? null;

    dto.id = notification.id;
    dto.type = notification.type;
    dto.audience = notification.audience;
    dto.title = notification.title;
    dto.message = notification.message;
    dto.metadata = notification.metadata;
    dto.actorId = notification.actorId;

    dto.isRead = !!readRecord;
    dto.readAt = readRecord?.readAt ?? null;

    dto.createdAt = notification.createdAt;

    return dto;
  }
}
