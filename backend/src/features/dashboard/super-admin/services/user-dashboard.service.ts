import { Injectable } from "@nestjs/common";
import { UserDashboardRepository } from "../repository/user-dashboard.repository";

@Injectable()
export class UserDashboardService {
  constructor(private readonly userDashboardRepository: UserDashboardRepository) {}

  async getUserStatistics() {
    return this.userDashboardRepository.getUserStatistics();
  }

  async getUserCountsByRole() {
    return this.userDashboardRepository.getUserCountsByRole();
  }
}
