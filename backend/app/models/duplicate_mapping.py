from sqlalchemy import Float, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk


class DuplicateMapping(Base, TimestampMixin):
    """Candidate duplicate link between a complaint and a prior complaint, scored by the AI agent."""

    __tablename__ = "duplicate_mappings"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    matched_complaint_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    ai_session_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("ai_sessions.id"), nullable=True)
    similarity_score: Mapped[float] = mapped_column(Float, nullable=False)  # 0-1
    reasoning: Mapped[str | None] = mapped_column(Text, nullable=True)
    confirmed: Mapped[bool | None] = mapped_column(nullable=True)  # null = unreviewed, true/false = QA decision

    ai_session: Mapped["AISession"] = relationship("AISession", back_populates="duplicate_matches")
