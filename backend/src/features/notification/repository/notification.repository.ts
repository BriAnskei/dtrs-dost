import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brackets, EntityManager, Repository, SelectQueryBuilder } from "typeorm";
import { decodeCursor, encodeCursor } from "../../../common/pagination/cursor";
import { PaginatedResponse } from "../../../common/pagination/paginated-response";
import { FindNotificationsQueryDto } from "../dto/find-notification-query.dto";
import { NotificationEntity } from "../entities/notification.entity";
import { NotificationSortOrder } from "../enum/notification-sort-order.enum";
import { CreateNotificationInput } from "../types/create-notification.type";
import { NotificationFetchScope } from "../types/notification-fetcher.type";

interface NotificationCursor {
  id: string;
  sort: NotificationSortOrder;
  sortValue: string;
}

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly repository: Repository<NotificationEntity>,
  ) {}

  async create(
    input: CreateNotificationInput,
    manager?: EntityManager,
  ): Promise<NotificationEntity> {
    const repository = manager
      ? manager.getRepository(NotificationEntity)
      : this.repository;

    const notification = repository.create({
      type: input.type,
      audience: input.audience,
      title: input.title,
      message: input.message,
      metadata: input.metadata ?? null,
      receiverId: input.receiverId ?? null,
      divisionId: input.divisionId ?? null,
      actorId: input.actorId ?? null,
    });

    return repository.save(notification);
  }

  async createMany(
    inputs: CreateNotificationInput[],
    manager?: EntityManager,
  ): Promise<NotificationEntity[]> {
    if (inputs.length === 0) {
      return [];
    }

    const repository = manager
      ? manager.getRepository(NotificationEntity)
      : this.repository;

    const notifications = inputs.map((input) =>
      repository.create({
        type: input.type,
        audience: input.audience,
        title: input.title,
        message: input.message,
        metadata: input.metadata ?? null,
        receiverId: input.receiverId ?? null,
        divisionId: input.divisionId ?? null,
        actorId: input.actorId ?? null,
      }),
    );

    return repository.save(notifications);
  }

  async findAll(
    query: FindNotificationsQueryDto,
    scope: NotificationFetchScope,
  ): Promise<PaginatedResponse<NotificationEntity>> {
    const {
      limit,
      type,
      unreadOnly,
      cursor,
      sort = NotificationSortOrder.NEWEST,
    } = query;

    // An empty Brackets adds no condition, which would match every notification.
    if (scope.audiences.length === 0) {
      return { data: [], nextCursor: null };
    }

    const queryBuilder = this.repository
      .createQueryBuilder("notification")
      .leftJoinAndSelect(
        "notification.reads",
        "notificationRead",
        "notificationRead.readerId = :readerId",
        { readerId: scope.userId },
      )
      .where(
        new Brackets((qb) => {
          scope.audiences.forEach((item, i) => {
            qb.orWhere(
              new Brackets((aq) => {
                // Parameter names are suffixed with the index so branches don't overwrite each other.
                aq.where(`notification.audience = :audience${i}`, {
                  [`audience${i}`]: item.audience,
                });

                if (item.receiverId) {
                  aq.andWhere(`notification.receiverId = :receiverId${i}`, {
                    [`receiverId${i}`]: item.receiverId,
                  });
                }

                if (item.divisionId) {
                  aq.andWhere(`notification.divisionId = :divisionId${i}`, {
                    [`divisionId${i}`]: item.divisionId,
                  });
                }
              }),
            );
          });
        }),
      );

    if (type) {
      queryBuilder.andWhere("notification.type = :type", { type });
    }

    if (unreadOnly) {
      queryBuilder.andWhere("notificationRead.notificationId IS NULL");
    }

    if (cursor) {
      this.applyCursor(queryBuilder, cursor, sort);
    }

    this.applySorting(queryBuilder, sort);

    const notifications = await queryBuilder.take(limit + 1).getMany();

    const hasNextPage = notifications.length > limit;

    if (hasNextPage) {
      notifications.pop();
    }

    const lastNotification = notifications.at(-1);

    const nextCursor =
      hasNextPage && lastNotification
        ? encodeCursor<NotificationCursor>({
            id: lastNotification.id,
            sort,
            sortValue: lastNotification.createdAt.toISOString(),
          })
        : null;

    return { data: notifications, nextCursor };
  }

  private applyCursor(
    queryBuilder: SelectQueryBuilder<NotificationEntity>,
    cursor: string,
    sort: NotificationSortOrder,
  ): void {
    let decoded: NotificationCursor;

    try {
      decoded = decodeCursor<NotificationCursor>(cursor);
    } catch {
      throw new BadRequestException("Invalid cursor for notifications");
    }

    if (
      !decoded ||
      typeof decoded.id !== "string" ||
      decoded.sort !== sort ||
      typeof decoded.sortValue !== "string" ||
      Number.isNaN(Date.parse(decoded.sortValue))
    ) {
      throw new BadRequestException("Invalid cursor for notifications");
    }

    const operator = sort === NotificationSortOrder.NEWEST ? "<" : ">";

    queryBuilder.andWhere(
      `(notification.createdAt, notification.id) ${operator} (
        (
          SELECT cursor_row.created_at
          FROM notifications cursor_row
          WHERE cursor_row.id = CAST(:cursorId AS uuid)
        ),
        CAST(:cursorId AS uuid)
      )`,
      { cursorId: decoded.id },
    );
  }

  private applySorting(
    queryBuilder: SelectQueryBuilder<NotificationEntity>,
    sort: NotificationSortOrder,
  ): void {
    switch (sort) {
      case NotificationSortOrder.NEWEST:
        queryBuilder
          .orderBy("notification.createdAt", "DESC")
          .addOrderBy("notification.id", "DESC");
        break;

      case NotificationSortOrder.OLDEST:
        queryBuilder
          .orderBy("notification.createdAt", "ASC")
          .addOrderBy("notification.id", "ASC");
        break;

      default:
        throw new BadRequestException("Unsupported notification sort order");
    }
  }
}
