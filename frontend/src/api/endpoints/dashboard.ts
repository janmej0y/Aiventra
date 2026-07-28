import { apiClient } from "../client";
import type { DashboardOverview } from "../../types/dashboard";

export const dashboardApi = {
  overview: () => apiClient.get<DashboardOverview>("/dashboard/overview").then((r) => r.data),
};
