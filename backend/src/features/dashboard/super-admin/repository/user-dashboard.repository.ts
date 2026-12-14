import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DivisionEntity } from "../../../user/entities/division.entity";
import { UserEntity } from "../../../user/entities/user.entity";

@Injectable()
export class UserDashboardRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(DivisionEntity)
    private readonly divisionRepository: Repository<DivisionEntity>,
  ) {}

  async getUserStatistics() {
    const result = await this.userRepository
      .createQueryBuilder("user")
      .select(`COUNT(*) FILTER (WHERE user.role_id IN (2, 3, 4))`, "total")
      .addSelect(
        `COUNT(*) FILTER (
          WHERE user.role_id IN (2, 3, 4)
          AND user.is_active = true
        )`,
        "active",
      )
      .addSelect(
        `COUNT(*) FILTER (
          WHERE user.role_id IN (2, 3, 4)
          AND user.is_active = false
        )`,
        "disabled",
      )
      .getRawOne();

    const totalDivisions = await this.divisionRepository.count();

    return {
      total: Number(result?.total ?? 0),
      active: Number(result?.active ?? 0),
      disabled: Number(result?.disabled ?? 0),
      totalDivisions,
    };
  }

  async getUserCountsByRole() {
    const result = await this.userRepository
      .createQueryBuilder("user")
      .select("user.role_id", "roleId")
      .addSelect("COUNT(*)", "total")
      .where("user.role_id IN (:...roleIds)", {
        roleIds: [2, 3, 4],
      })
      .groupBy("user.role_id")
      .getRawMany<{
        roleId: number;
        total: string;
      }>();

    const counts = {
      admin: 0,
      receiverOfficer: 0,
      division: 0,
    };

    for (const row of result) {
      switch (Number(row.roleId)) {
        case 2:
          counts.admin = Number(row.total);
          break;
        case 3:
          counts.receiverOfficer = Number(row.total);
          break;
        case 4:
          counts.division = Number(row.total);
          break;
      }
    }

    return counts;
  }
}
