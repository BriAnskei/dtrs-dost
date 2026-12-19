import { BadRequestException, Injectable } from "@nestjs/common";
import { DashboardDateFilterDto } from "../../shared/dto/dashboard-date-filter.dto";
import { SuperAdminDashboardDocumentRepository } from "../repository/super-admin-dashboard-document.repository";
import { DashboardDocumentStatistics } from "../types/incoming-dashboard-statistics.type";

import { SuperAdminDashboardMonthlyDocumentCountResult } from "../types/super-admin-dashboard-monthly-document-count.types";

const APP_TIME_ZONE = "Asia/Manila";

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

  private getDefaultDateRange(): {
    startDate: string;
    endDate: string;
  } {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: APP_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const [year, month, day] = today.split("-").map(Number);

    // Subtract six calendar months while preserving a valid day.
    const targetMonth = month - 1 - 6;
    const targetYear = year + Math.floor(targetMonth / 12);
    const normalizedMonth = ((targetMonth % 12) + 12) % 12;

    const lastDayOfTargetMonth = new Date(
      Date.UTC(targetYear, normalizedMonth + 1, 0),
    ).getUTCDate();

    const startDate = new Date(
      Date.UTC(targetYear, normalizedMonth, Math.min(day, lastDayOfTargetMonth)),
    )
      .toISOString()
      .slice(0, 10);

    return {
      startDate,
      endDate: today,
    };
  }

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
      startDate && endDate ? { startDate, endDate } : this.getDefaultDateRange();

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
