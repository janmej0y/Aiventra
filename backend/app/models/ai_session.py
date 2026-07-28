from typing import List

from sqlalchemy import Enum, Float, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, JSONVariant, TimestampMixin, uuid_pk
from app.models.enums import AISessionStatus


class AISession(Base, TimestampMixin):
    """One row per LangGraph pipeline run against a complaint — the full agent state snapshot."""

    __tablename__ = "ai_sessions"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str] = mapped_column(
        UUID(as_uuid=True), ForeignKey("complaints.id"), index=True, nullable=False
    )
    triggered_by_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    model_used: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[AISessionStatus] = mapped_column(
        Enum(AISessionStatus, name="ai_session_status"), default=AISessionStatus.RUNNING, nullable=False
    )
    input_summary: Mapped[str | None] = mapped_column(String(500), nullable=True)
    extracted_fields: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    classification: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    risk_output: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    root_cause_suggestion: Mapped[str | None] = mapped_column(nullable=True)
    capa_suggestion: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    summary: Mapped[str | None] = mapped_column(nullable=True)
    recommended_next_actions: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    missing_fields: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)
    duration_ms: Mapped[int | None] = mapped_column(nullable=True)
    error_message: Mapped[str | None] = mapped_column(nullable=True)

    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="ai_sessions")
    duplicate_matches: Mapped[List["DuplicateMapping"]] = relationship(
        "DuplicateMapping", back_populates="ai_session", cascade="all, delete-orphan"
    )
