import { Controller, Get, Query, Req } from "@nestjs/common";
import { AuthenticatedRequest } from "../../../auth/authentication/types/authenticated-request";
import { Roles } from "../../../auth/authorization/decorator/roles.decorator";
import { Role } from "../../../auth/authorization/enum/roles.enum";
import { FindNotificationsQueryDto } from "../dto/find-notification-query.dto";
import { FindNotificationsUseCase } from "../usecase/find-notification-usecase";

type NewType = AuthenticatedRequest;

@Controller("notifications")
export class NotificationController {
  constructor(private readonly findNotificationsUseCase: FindNotificationsUseCase) {}

  @Get()
  @Roles(Role.SuperAdmin, Role.Admin, Role.ReceiverOfficer, Role.Division)
  findAll(@Query() query: FindNotificationsQueryDto, @Req() req: NewType) {
    const { id, role_id, division_id } = req.user;
    return this.findNotificationsUseCase.execute(query, {
      id,
      division_id,
      role: role_id,
    });
  }
}
