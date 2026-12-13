import { Logger } from "@nestjs/common";
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { NotificationType } from "../../notification/enum/notification.enum";
import { NotificationSocketAuthService } from "../auth/notification-socket-auth.service";
import { NotificationRooms } from "../constants/notifiation-rooms.constant";

interface NotificationChangedPayload {
  notificationId: string;
  type: NotificationType;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL ?? "http://localhost:5173",
    credentials: true,
  },
})
export class NotificationGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationGateway.name);

  @WebSocketServer()
  private server: Server;

  constructor(private readonly socketAuthService: NotificationSocketAuthService) {}

  afterInit(server: Server): void {
    server.use(async (client, next) => {
      try {
        const identity = await this.socketAuthService.authenticate(client);

        client.data.identity = identity;

        const rooms = this.socketAuthService.getRooms(identity);

        await Promise.all(rooms.map((room) => client.join(room)));

        next();
      } catch (error) {
        this.logger.warn(
          `Notification socket authentication failed: ${client.id} - ${error.message}`,
        );

        next(new Error("Unauthorized"));
      }
    });

    this.logger.log("Notification Socket.IO gateway initialized.");
  }

  handleConnection(client: Socket): void {
    const identity = client.data.identity;

    if (!identity) {
      client.disconnect(true);
      return;
    }

    this.logger.debug(`Notification socket connected: ${identity.userId}`);
  }

  handleDisconnect(client: Socket): void {
    const identity = client.data.identity;

    if (identity) {
      this.logger.debug(`Notification socket disconnected: ${identity.userId}`);
    }
  }
  broadcastToRooms(
    rooms: string[],
    payload: NotificationChangedPayload,
    excludeUserId?: string | null,
  ): void {
    if (rooms.length === 0) {
      return;
    }

    let emitter = this.server.to(rooms);

    if (excludeUserId) {
      emitter = emitter.except(NotificationRooms.self(excludeUserId));
    }

    emitter.emit("notification:changed", payload);
  }
}
