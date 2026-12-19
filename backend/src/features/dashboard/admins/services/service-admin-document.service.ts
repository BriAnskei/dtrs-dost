import { Injectable } from "@nestjs/common";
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
    return this.adminDashboardDocumentRepository.getDocumentCounts(startDate, endDate);
  }

  async getDocumentStatusCounts(
    startDate?: string,
    endDate?: string,
  ): Promise<AdminDashboardDocumentStatusCountResult> {
    return this.adminDashboardDocumentRepository.getDocumentStatusCounts(
      startDate,
      endDate,
    );
  }
}
