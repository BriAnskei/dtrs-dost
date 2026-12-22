import { BadRequestException, ForbiddenException, Injectable } from "@nestjs/common";
import { PaginatedResponse } from "../../../../common/pagination/paginated-response";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { getDefaultDateRange } from "../../utils/date-range.util";
import { DivisionPendingNoticeResponseDto } from "../dto/division-pending-notice-response.dto";
import { FindPendingDivisionNoticesQueryDto } from "../dto/find-pendiong-=division-notices-query.dto";
import { DivisionDashboardRepository } from "../repository/division-dashboard.repository";
import {
  DivisionDashboardAssignmentCounts,
  DivisionDashboardSummary,
} from "../types/division-dashboard-summary";

@Injectable()
export class DivisionDashboardService {
  constructor(
    private readonly divisionDashboardRepository: DivisionDashboardRepository,
  ) {}

  private resolveDateRange(query: DashboardDateFilterDto) {
    const defaultDateRange = getDefaultDateRange();

    const dateRange = {
      startDate: query.startDate ?? defaultDateRange.startDate,
      endDate: query.endDate ?? defaultDateRange.endDate,
    };

    if (dateRange.startDate > dateRange.endDate) {
      throw new BadRequestException("Start date must not be later than end date.");
    }

    return dateRange;
  }

  async getSummary(
    divisionId: string | null,
    query: DashboardDateFilterDto,
  ): Promise<DivisionDashboardSummary> {
    if (!divisionId) {
      throw new ForbiddenException("Your account is not assigned to a division.");
    }

    const dateRange = this.resolveDateRange(query);

    const summary = await this.divisionDashboardRepository.getSummary(
      divisionId,
      dateRange,
    );

    return {
      date_range: dateRange,
      ...summary,
    };
  }

  async getAssignmentCounts(
    divisionId: string | null,
    query: DashboardDateFilterDto,
  ): Promise<DivisionDashboardAssignmentCounts> {
    if (!divisionId) {
      throw new ForbiddenException("Your account is not assigned to a division.");
    }

    const dateRange = this.resolveDateRange(query);

    const counts = await this.divisionDashboardRepository.getAssignmentCounts(
      divisionId,
      dateRange,
    );

    return {
      date_range: dateRange,
      ...counts,
    };
  }

  async getPendingNotices(
    divisionId: string | null,
    query: FindPendingDivisionNoticesQueryDto,
  ): Promise<PaginatedResponse<DivisionPendingNoticeResponseDto>> {
    if (!divisionId) {
      throw new ForbiddenException("Your account is not assigned to a division");
    }

    const { data, nextCursor } =
      await this.divisionDashboardRepository.findPendingNotices(
        divisionId,
        query.limit,
        query.cursor,
      );

    return {
      data: data.map((record) => this.toPendingNoticeDto(record)),
      nextCursor,
    };
  }

  private toPendingNoticeDto(
    record: DivisionPendingNoticeResponseDto,
  ): DivisionPendingNoticeResponseDto {
    const dto = new DivisionPendingNoticeResponseDto();

    dto.id = record.id;
    dto.subject = record.subject;
    dto.code = record.code;
    dto.notice_of_action = record.notice_of_action;
    dto.created_at = record.created_at;

    return dto;
  }
}
