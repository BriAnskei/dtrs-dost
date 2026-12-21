import { BadRequestException, Injectable } from "@nestjs/common";
import { getDefaultDateRange } from "../../utils/date-range.util";
import { AdminDashboardDocumentRepository } from "../repository/admin-dashboard-document.repository";
import { AdminDashboardDocumentCountResult } from "../types/admin-dashboard-document-counts.types";
import { AdminDashboardDocumentStatusCountResult } from "../types/admin-dashboard-document-status-count.types";

@Injectable()
export class AdminDashboardDocumentService {
  constructor(
    private readonly adminDashboardDocumentRepository: AdminDashboardDocumentRepository,
  ) {}

  async getDocumentCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<AdminDashboardDocumentCountResult> {
    const defaultDateRange = getDefaultDateRange();

    const resolvedStartDate = startDate ?? defaultDateRange.startDate;
    const resolvedEndDate = endDate ?? defaultDateRange.endDate;
    if (resolvedStartDate > resolvedEndDate) {
      throw new BadRequestException("startDate must not be later than endDate");
    }

    return this.adminDashboardDocumentRepository.getDocumentCounts(
      resolvedStartDate,
      resolvedEndDate,
    );
  }

  async getDocumentStatusCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<AdminDashboardDocumentStatusCountResult> {
    const defaultDateRange = getDefaultDateRange();

    const resolvedStartDate = startDate ?? defaultDateRange.startDate;
    const resolvedEndDate = endDate ?? defaultDateRange.endDate;

    if (resolvedStartDate > resolvedEndDate) {
      throw new BadRequestException("startDate must not be later than endDate");
    }

    return this.adminDashboardDocumentRepository.getDocumentStatusCounts(
      resolvedStartDate,
      resolvedEndDate,
    );
  }
}
