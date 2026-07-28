export interface DashboardMetrics {
  open_complaints: number;
  closed_complaints: number;
  critical_complaints: number;
  pending_investigations: number;
  average_resolution_days: number;
}

export interface TrendPoint {
  period: string;
  count: number;
}

export interface CategoryBreakdown {
  label: string;
  count: number;
}

export interface RecentActivityItem {
  complaint_id: string;
  event_type: string;
  field_name: string | null;
  created_at: string;
}

export interface DashboardOverview {
  metrics: DashboardMetrics;
  monthly_trend: TrendPoint[];
  risk_distribution: CategoryBreakdown[];
  complaint_categories: CategoryBreakdown[];
  recent_activity: RecentActivityItem[];
}
