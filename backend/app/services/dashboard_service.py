from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.complaint import Complaint
from app.models.complaint_history import ComplaintHistory
from app.models.enums import ComplaintStatus, Severity
from app.schemas.dashboard import (
    CategoryBreakdown,
    DashboardMetrics,
    DashboardOverview,
    TrendPoint,
)

CLOSED_STATUSES = {ComplaintStatus.CLOSED}


class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    def overview(self) -> DashboardOverview:
        total_open = self.db.execute(
            select(func.count()).select_from(Complaint).where(Complaint.status != ComplaintStatus.CLOSED)
        ).scalar_one()
        total_closed = self.db.execute(
            select(func.count()).select_from(Complaint).where(Complaint.status == ComplaintStatus.CLOSED)
        ).scalar_one()
        critical = self.db.execute(
            select(func.count()).select_from(Complaint).where(Complaint.severity == Severity.CRITICAL)
        ).scalar_one()
        pending_investigation = self.db.execute(
            select(func.count())
            .select_from(Complaint)
            .where(Complaint.status == ComplaintStatus.UNDER_INVESTIGATION)
        ).scalar_one()

        closed_rows = self.db.execute(
            select(Complaint.created_at, Complaint.closed_at).where(Complaint.closed_at.isnot(None))
        ).all()
        if closed_rows:
            avg_days = sum((row.closed_at - row.created_at).total_seconds() for row in closed_rows) / (
                len(closed_rows) * 86400
            )
        else:
            avg_days = 0.0

        metrics = DashboardMetrics(
            open_complaints=total_open,
            closed_complaints=total_closed,
            critical_complaints=critical,
            pending_investigations=pending_investigation,
            average_resolution_days=round(avg_days, 1),
        )

        trend_rows = self.db.execute(
            select(
                func.to_char(Complaint.created_at, "YYYY-MM").label("period"),
                func.count().label("count"),
            )
            .group_by("period")
            .order_by("period")
        ).all()
        monthly_trend = [TrendPoint(period=r.period, count=r.count) for r in trend_rows]

        risk_rows = self.db.execute(
            select(Complaint.severity, func.count()).group_by(Complaint.severity)
        ).all()
        risk_distribution = [
            CategoryBreakdown(label=(sev.value if sev else "unclassified"), count=count)
            for sev, count in risk_rows
        ]

        category_rows = self.db.execute(
            select(Complaint.complaint_type, func.count()).group_by(Complaint.complaint_type)
        ).all()
        complaint_categories = [
            CategoryBreakdown(label=t.value, count=count) for t, count in category_rows
        ]

        recent = self.db.execute(
            select(ComplaintHistory).order_by(ComplaintHistory.created_at.desc()).limit(10)
        ).scalars().all()
        recent_activity = [
            {
                "complaint_id": str(r.complaint_id),
                "event_type": r.event_type,
                "field_name": r.field_name,
                "created_at": r.created_at.isoformat(),
            }
            for r in recent
        ]

        return DashboardOverview(
            metrics=metrics,
            monthly_trend=monthly_trend,
            risk_distribution=risk_distribution,
            complaint_categories=complaint_categories,
            recent_activity=recent_activity,
        )
