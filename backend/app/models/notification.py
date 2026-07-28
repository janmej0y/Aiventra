from sqlalchemy import Enum, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk
from app.models.enums import NotificationStatus


class Notification(Base, TimestampMixin):
    __tablename__ = "notification_queue"

    id: Mapped[str] = uuid_pk()
    recipient_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    complaint_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=True)
    channel: Mapped[str] = mapped_column(String(50), nullable=False, default="in_app")
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[NotificationStatus] = mapped_column(
        Enum(NotificationStatus, name="notification_status"), default=NotificationStatus.PENDING, nullable=False
    )
    read_at: Mapped[str | None] = mapped_column(nullable=True)

    recipient: Mapped["User"] = relationship("User")
