from pydantic import BaseModel


class DashboardMetrics(BaseModel):
    open_complaints: int
    closed_complaints: int
    critical_complaints: int
    pending_investigations: int
    average_resolution_days: float


class TrendPoint(BaseModel):
    period: str
    count: int


class CategoryBreakdown(BaseModel):
    label: str
    count: int


class DashboardOverview(BaseModel):
    metrics: DashboardMetrics
    monthly_trend: list[TrendPoint]
    risk_distribution: list[CategoryBreakdown]
    complaint_categories: list[CategoryBreakdown]
    recent_activity: list[dict]
