from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.complaint import Complaint
from app.models.enums import ComplaintStatus


class ComplaintRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, complaint_id: UUID) -> Complaint | None:
        stmt = (
            select(Complaint)
            .options(joinedload(Complaint.customer), joinedload(Complaint.product))
            .where(Complaint.id == complaint_id)
        )
        return self.db.execute(stmt).unique().scalar_one_or_none()

    def get_by_number(self, complaint_number: str) -> Complaint | None:
        stmt = select(Complaint).where(Complaint.complaint_number == complaint_number)
        return self.db.execute(stmt).scalar_one_or_none()

    def list(
        self,
        *,
        page: int = 1,
        page_size: int = 20,
        status: ComplaintStatus | None = None,
        search: str | None = None,
    ) -> tuple[list[Complaint], int]:
        stmt = select(Complaint).options(joinedload(Complaint.customer), joinedload(Complaint.product))
        count_stmt = select(func.count()).select_from(Complaint)

        if status:
            stmt = stmt.where(Complaint.status == status)
            count_stmt = count_stmt.where(Complaint.status == status)
        if search:
            like = f"%{search}%"
            stmt = stmt.where(
                (Complaint.complaint_number.ilike(like)) | (Complaint.description.ilike(like))
            )
            count_stmt = count_stmt.where(
                (Complaint.complaint_number.ilike(like)) | (Complaint.description.ilike(like))
            )

        total = self.db.execute(count_stmt).scalar_one()
        stmt = stmt.order_by(Complaint.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
        items = self.db.execute(stmt).unique().scalars().all()
        return list(items), total

    def create(self, complaint: Complaint) -> Complaint:
        self.db.add(complaint)
        self.db.flush()
        return complaint

    def next_complaint_number(self) -> str:
        year = func.extract("year", func.now())
        count = self.db.execute(select(func.count()).select_from(Complaint)).scalar_one()
        from datetime import datetime

        return f"CMP-{datetime.utcnow().year}-{count + 1:05d}"

    def delete(self, complaint: Complaint) -> None:
        self.db.delete(complaint)
