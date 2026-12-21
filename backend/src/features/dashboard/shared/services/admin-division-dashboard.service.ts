import { BadRequestException, Injectable } from "@nestjs/common";
import { getDefaultDateRange } from "../../utils/date-range.util";
import { DashboardDateFilterDto } from "../dto/dashboard-date-filter.dto";
import {
  AdminDashboardDivisionRepository,
  DivisionDocumentCountResult,
} from "../repository/admin-division-dashboard-repository";

export interface AdminDashboardDivisionCountResponse {
  period: {
    startDate: string;
    endDate: string;
  };
  divisions: DivisionDocumentCountResult[];
}

@Injectable()
export class AdminDashboardDivisionService {
  constructor(private readonly divisionRepository: AdminDashboardDivisionRepository) {}

  async getDivisionDocumentCounts(
    filters: DashboardDateFilterDto,
  ): Promise<AdminDashboardDivisionCountResponse> {
    const defaultRange = getDefaultDateRange();

    const startDate = filters.startDate ?? defaultRange.startDate;
    const endDate = filters.endDate ?? defaultRange.endDate;

    if (startDate > endDate) {
      throw new BadRequestException("startDate must not be later than endDate");
    }

    const divisions = await this.divisionRepository.getDivisionDocumentCounts(
      startDate,
      endDate,
    );

    return {
      period: {
        startDate,
        endDate,
      },
      divisions,
    };
  }
}
