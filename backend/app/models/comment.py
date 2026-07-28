from sqlalchemy import Boolean, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk


class Comment(Base, TimestampMixin):
    __tablename__ = "comments"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=False)
    author_id: Mapped[str] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    is_internal: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="comments")
    author: Mapped["User"] = relationship("User", back_populates="comments")
