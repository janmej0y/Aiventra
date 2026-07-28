from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, JSONVariant, TimestampMixin, uuid_pk


class ComplaintHistory(Base, TimestampMixin):
    """One row per field-level change or lifecycle transition on a complaint (ALCOA+ trail)."""

    __tablename__ = "complaint_history"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    actor_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)  # e.g. "status_changed", "field_updated"
    field_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    old_value: Mapped[str | None] = mapped_column(Text, nullable=True)
    new_value: Mapped[str | None] = mapped_column(Text, nullable=True)
    metadata_json: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)

    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="history")
