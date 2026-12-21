import { BadRequestException, Injectable } from "@nestjs/common";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { getDefaultDateRange } from "../../utils/date-range.util";
import { RecieverDashboardRepository } from "../repository/reciever-dashboard.repository";
import { ReceiverDashboardExtractedQueueStatistics } from "../types/reciever-dashboard-extracted-queue-counts.types";

interface DateRange {
  startDate: string;
  endDate: string;
}

@Injectable()
export class RecieverDashboardService {
  constructor(private readonly repository: RecieverDashboardRepository) {}

  async getQueueStatistics(
    receiverId: string,
    query: DashboardDateFilterDto,
  ): Promise<ReceiverDashboardExtractedQueueStatistics> {
    let dateRange: DateRange;

    if (query.startDate && query.endDate) {
      dateRange = {
        startDate: query.startDate,
        endDate: query.endDate,
      };
    } else {
      dateRange = getDefaultDateRange();
    }

    if (dateRange.startDate > dateRange.endDate) {
      throw new BadRequestException("Start date must not be later than end date.");
    }

    const statistics = await this.repository.getQueueStatistics(
      receiverId,
      dateRange.startDate,
      dateRange.endDate,
    );

    return {
      ...statistics,
      period: dateRange,
    };
  }
}
