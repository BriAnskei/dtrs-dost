import { apiClient } from "../../../../../lib/api-client";
import type { IncomingDocumentTrackingResponse } from "../types/incoming-document-tracking.types";

export const incomingDocumentTrackingService = {
  async getTracking(token: string): Promise<IncomingDocumentTrackingResponse> {
    const { data } = await apiClient.get<IncomingDocumentTrackingResponse>(
      `/incoming-documents/${encodeURIComponent(token)}/tracking`,
    );

    return data;
  },
};
