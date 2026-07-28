from datetime import date

from sqlalchemy import Date, Enum, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk
from app.models.enums import CAPAStatus, CAPAType


class CAPA(Base, TimestampMixin):
    __tablename__ = "capas"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    capa_type: Mapped[CAPAType] = mapped_column(Enum(CAPAType, name="capa_type"), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    root_cause: Mapped[str | None] = mapped_column(Text, nullable=True)
    owner_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[CAPAStatus] = mapped_column(Enum(CAPAStatus, name="capa_status"), default=CAPAStatus.OPEN, nullable=False)
    effectiveness_check: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_ai_suggested: Mapped[bool] = mapped_column(default=False, nullable=False)

    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="capas")
