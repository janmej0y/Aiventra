import { apiClient } from "../client";
import type { Page } from "../../types/complaint";

export interface AuditLogOut {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
}

export const auditLogsApi = {
  list: (page: number, pageSize = 20) =>
    apiClient
      .get<Page<AuditLogOut>>("/audit-logs", { params: { page, page_size: pageSize } })
      .then((r) => r.data),
};
