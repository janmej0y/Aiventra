import { apiClient } from "../client";
import type { AISessionResult, AttachmentOut, IntakeAnalysisResult } from "../../types/ai";

export const aiApi = {
  uploadAttachment: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post<AttachmentOut>("/attachments/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  analyzeIntake: (payload: { raw_text?: string; attachment_id?: string }) =>
    apiClient.post<IntakeAnalysisResult>("/ai/intake/analyze", payload).then((r) => r.data),
  analyzeComplaint: (complaintId: string) =>
    apiClient
      .post<AISessionResult>(`/ai/complaints/${complaintId}/analyze`)
      .then((r) => r.data),
  listSessions: (complaintId: string) =>
    apiClient
      .get<AISessionResult[]>(`/ai/complaints/${complaintId}/sessions`)
      .then((r) => r.data),
  ask: (complaintId: string, question: string) =>
    apiClient
      .post<{ answer: string; references: string[] }>("/ai/ask", {
        complaint_id: complaintId,
        question,
      })
      .then((r) => r.data),
};
