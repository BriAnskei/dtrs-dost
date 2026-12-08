import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type { OutgoingDocumentDetailsResponse } from "../details-page/types/outgoing-document-details.types";
import type {
  FindOutgoingDocumentsParams,
  OutgoingDocumentResponse,
} from "../list/types/outgoing-document.type";

export const outgoingDocumentService = {
  async findAll(
    params: FindOutgoingDocumentsParams,
  ): Promise<PaginatedResponse<OutgoingDocumentResponse>> {
    const { data } = await apiClient.get<PaginatedResponse<OutgoingDocumentResponse>>(
      "/outgoing-documents",
      {
        params,
      },
    );

    return data;
  },

  async findOne(id: string): Promise<OutgoingDocumentDetailsResponse> {
    const { data } = await apiClient.get<OutgoingDocumentDetailsResponse>(
      `/outgoing-documents/${encodeURIComponent(id)}`,
    );

    return data;
  },
};
