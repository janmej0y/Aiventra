from sqlalchemy import Enum, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk
from app.models.enums import AttachmentType


class Attachment(Base, TimestampMixin):
    __tablename__ = "attachments"

    id: Mapped[str] = uuid_pk()
    complaint_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("complaints.id"), nullable=True)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_type: Mapped[AttachmentType] = mapped_column(Enum(AttachmentType, name="attachment_type"), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(Integer, nullable=False)
    storage_path: Mapped[str] = mapped_column(String(500), nullable=False)
    extracted_text: Mapped[str | None] = mapped_column(nullable=True)

    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="attachments")
