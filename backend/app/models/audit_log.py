from sqlalchemy import ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, JSONVariant, TimestampMixin, uuid_pk


class AuditLog(Base, TimestampMixin):
    """System-wide audit trail: auth events, admin actions, and any entity mutation."""

    __tablename__ = "audit_logs"

    id: Mapped[str] = uuid_pk()
    actor_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    action: Mapped[str] = mapped_column(String(100), nullable=False)  # e.g. "complaint.status_changed"
    entity_type: Mapped[str] = mapped_column(String(100), nullable=False)
    entity_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    details: Mapped[dict | None] = mapped_column(JSONVariant, nullable=True)

    actor: Mapped["User"] = relationship("User", back_populates="audit_logs")
