import { BadRequestException, Injectable } from "@nestjs/common";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { getDefaultDateRange } from "../../utils/date-range.util";
import { SuperAdminDashboardDocumentRepository } from "../repository/super-admin-dashboard-document.repository";
import { DashboardDocumentStatistics } from "../types/incoming-dashboard-statistics.type";
import { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.types";

@Injectable()
export class SuperAdminDashboardDocumentService {
  private static readonly MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  constructor(
    private readonly documentRepository: SuperAdminDashboardDocumentRepository,
  ) {}

  async getDocumentStatistics(
    query: DashboardDateFilterDto,
  ): Promise<DashboardDocumentStatistics> {
    const { startDate, endDate } = query;

    // Both dates must be provided together.
    if (Boolean(startDate) !== Boolean(endDate)) {
      throw new BadRequestException(
        "Both startDate and endDate must be provided together",
      );
    }

    // Resolve the default range when no dates are provided.
    const dateRange =
      startDate && endDate ? { startDate, endDate } : getDefaultDateRange();

    if (dateRange.startDate > dateRange.endDate) {
      throw new BadRequestException("startDate must not be later than endDate");
    }

    const counts = await this.documentRepository.getDocumentCounts(
      dateRange.startDate,
      dateRange.endDate,
    );

    const incomingDocuments = counts.incomingActiveCount;
    const outgoingDocuments = counts.outgoingActiveCount;

    return {
      totalDocuments: incomingDocuments + outgoingDocuments,
      incomingDocuments,
      outgoingDocuments,
      archivedDocuments: counts.incomingArchivedCount + counts.outgoingArchivedCount,
    };
  }

  async getMonthlyDocumentCounts(): Promise<SuperAdminDashboardMonthlyDocumentCountResult> {
    const result = await this.documentRepository.getMonthlyDocumentCounts();

    return {
      year: result.year,
      monthlyCounts: result.monthlyCounts.map((item) => {
        const incomingCount = Number(item.incoming_count);
        const outgoingCount = Number(item.outgoing_count);

        return {
          month: item.month,
          monthName: SuperAdminDashboardDocumentService.MONTH_NAMES[item.month - 1],
          totalCount: incomingCount + outgoingCount,
          incomingCount,
          outgoingCount,
        };
      }),
    };
  }
}
