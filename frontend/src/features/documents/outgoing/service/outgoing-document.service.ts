import { apiClient } from "../../../../lib/api-client";
import type { PaginatedResponse } from "../../../../type/paginated-response.type";
import type { UpdateOutgoingDocumentStatusPayload } from "../details-page/types/update-outgoing-document-status.types";
import type {
  DivisionOutgoingDocument,
  FindDivisionOutgoingDocumentsParams,
} from "../division-list/types/division-outgoing-document.type";
import type {
  FindOutgoingDocumentsParams,
  OutgoingDocumentResponse,
} from "../list/types/outgoing-document.type";
import type {
  AssignOutgoingDocumentToDivisionRequest,
  OutgoingDocumentRoutedDivision,
} from "../shared/types/outgoing-document.types";
import type { OutgoingDocumentDetailsResponse } from "../shared/types/outgoing-document-details.types";

const OUTGOING_DOCUMENTS_ENDPOINT = "/outgoing-documents";

export const outgoingDocumentService = {
  async assignToDivision(
    outgoingDocumentId: string,
    payload: AssignOutgoingDocumentToDivisionRequest,
  ): Promise<void> {
    await apiClient.post(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(outgoingDocumentId)}/routings`,
      payload,
    );
  },

  async findAllByDivision(
    params?: FindDivisionOutgoingDocumentsParams,
  ): Promise<PaginatedResponse<DivisionOutgoingDocument>> {
    const { data } = await apiClient.get<PaginatedResponse<DivisionOutgoingDocument>>(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/division`,
      { params },
    );

    return data;
  },

  async findAll(
    params: FindOutgoingDocumentsParams,
  ): Promise<PaginatedResponse<OutgoingDocumentResponse>> {
    const { data } = await apiClient.get<PaginatedResponse<OutgoingDocumentResponse>>(
      OUTGOING_DOCUMENTS_ENDPOINT,
      { params },
    );

    return data;
  },

  async findOne(id: string): Promise<OutgoingDocumentDetailsResponse> {
    const { data } = await apiClient.get<OutgoingDocumentDetailsResponse>(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(id)}`,
    );

    return data;
  },

  async getDivisionOutgoingDocumentDetails(
    incomingDocumentId: string,
  ): Promise<OutgoingDocumentDetailsResponse> {
    const response = await apiClient.get<OutgoingDocumentDetailsResponse>(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/division/${encodeURIComponent(incomingDocumentId)}`,
    );

    return response.data;
  },

  async getFile(id: string, signal?: AbortSignal): Promise<Blob> {
    const response = await apiClient.get<Blob>(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(id)}/file`,
      {
        responseType: "blob",
        signal,
      },
    );

    return response.data;
  },

  async getRoutedDivisions(
    outgoingDocumentId: string,
  ): Promise<OutgoingDocumentRoutedDivision[]> {
    const { data } = await apiClient.get<OutgoingDocumentRoutedDivision[]>(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(outgoingDocumentId)}/routings`,
    );

    return data;
  },

  async updateStatus(
    id: string,
    payload: UpdateOutgoingDocumentStatusPayload,
  ): Promise<void> {
    await apiClient.patch(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(id)}/status`,
      payload,
    );
  },

  async archive(id: string): Promise<void> {
    await apiClient.patch(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(id)}/archive`,
    );
  },

  async deleteRouting(outgoingDocumentId: string, routingId: string): Promise<void> {
    await apiClient.delete(
      `${OUTGOING_DOCUMENTS_ENDPOINT}/${encodeURIComponent(outgoingDocumentId)}/routings/${encodeURIComponent(routingId)}`,
    );
  },
};
