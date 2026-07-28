import { apiClient } from "../client";
import type {
  CAPAOut,
  CommentOut,
  ComplaintCreatePayload,
  ComplaintHistoryOut,
  ComplaintListItem,
  ComplaintOut,
  ComplaintUpdatePayload,
  Page,
} from "../../types/complaint";
import type { ComplaintStatus } from "../../types/enums";

export interface ListComplaintsParams {
  page?: number;
  page_size?: number;
  status?: ComplaintStatus;
  search?: string;
}

export const complaintsApi = {
  list: (params: ListComplaintsParams) =>
    apiClient
      .get<Page<ComplaintListItem>>("/complaints", { params })
      .then((r) => r.data),
  get: (id: string) => apiClient.get<ComplaintOut>(`/complaints/${id}`).then((r) => r.data),
  create: (payload: ComplaintCreatePayload) =>
    apiClient.post<ComplaintOut>("/complaints", payload).then((r) => r.data),
  update: (id: string, payload: ComplaintUpdatePayload) =>
    apiClient.patch<ComplaintOut>(`/complaints/${id}`, payload).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/complaints/${id}`),
  history: (id: string) =>
    apiClient.get<ComplaintHistoryOut[]>(`/complaints/${id}/history`).then((r) => r.data),
  comments: (id: string) =>
    apiClient.get<CommentOut[]>(`/complaints/${id}/comments`).then((r) => r.data),
  addComment: (id: string, body: string, isInternal = true) =>
    apiClient
      .post<CommentOut>(`/complaints/${id}/comments`, { body, is_internal: isInternal })
      .then((r) => r.data),
  capas: (id: string) => apiClient.get<CAPAOut[]>(`/complaints/${id}/capas`).then((r) => r.data),
};
