import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import {
  NotificationAudience,
  NotificationType,
} from "../../notification/enum/notification.enum";
import { NotificationRooms } from "../constants/notifiation-rooms.constant";
import { NotificationEvents } from "../constants/notification-events.constant";
import { NotificationCreatedEvent } from "../dto/notification-created.event";

@Injectable()
export class NotificationRealtimePublisher {
  constructor(private readonly eventEmitter: EventEmitter2) {}
  publishCreated(notification: {
    id: string;
    type: NotificationType;
    audience: NotificationAudience;
    receiverId: string | null;
    divisionId: string | null;
    actorId: string | null;
  }): void {
    const event: NotificationCreatedEvent = {
      notificationId: notification.id,
      type: notification.type,
      audience: notification.audience,
      receiverId: notification.receiverId,
      divisionId: notification.divisionId,
      actorId: notification.actorId,
    };

    this.eventEmitter.emit(NotificationEvents.CREATED, event);
  }

  /**
   * Publishes an incoming-document change event so every socket currently
   * viewing the document (joined via the `incoming:<documentId>` room) can
   * invalidate its details-page queries.
   *
   * Rooms whose members already receive a notification for this change are
   * excluded so they can refetch through `notification:changed` instead of
   * receiving a duplicate invalidation event. Exclusion is computed by room
   * name (O(1)) rather than by user ID, allowing it to scale independently
   * of the number of users in each room.
   *
   * @param excludeRooms Optional override of the rooms to exclude. When
   *   omitted, the excluded rooms are computed from `officeType`,
   *   `divisionId`, and `actorId` using {@link computeExcludeRooms}.
   */
  publishIncomingDocumentOnChange(event: {
    documentId: string;
    divisionId: string | null;
    officeType: string;
    actorId: string | null;
    excludeRooms?: string[];
  }): void {
    const excludeRooms =
      event.excludeRooms ??
      this.computeExcludeRooms(event.officeType, event.divisionId, event.actorId);

    this.eventEmitter.emit(NotificationEvents.INCOMING_DOCUMENT_ON_CHANGE_LISTENER, {
      ...event,
      excludeRooms,
    });
  }

  /**
   * Returns the Socket.IO room names whose members already receive a
   * notification for this assignment creation, plus the actor's self room.
   * Main office assignments notify every admin and super admin (via
   * `role:admin` / `role:super_admin`); division assignments notify every
   * member of the target division (via `division:<divisionId>`).
   *
   * Excluding by room name keeps this O(1) regardless of how many users are
   * in each room, since every socket joins its role/division/self rooms at
   * connect time.
   */
  computeExcludeRooms(
    officeType: string,
    divisionId: string | null,
    actorId: string | null,
  ): string[] {
    const excludeRooms = new Set<string>();

    if (officeType === "MAIN") {
      excludeRooms.add(NotificationRooms.admin());
      excludeRooms.add(NotificationRooms.superAdmin());
    } else if (officeType === "DIVISION" && divisionId) {
      excludeRooms.add(NotificationRooms.division(divisionId));
    }

    // Never send the actor their own incoming-room invalidation.
    if (actorId) {
      excludeRooms.add(NotificationRooms.self(actorId));
    }

    return Array.from(excludeRooms);
  }
}
