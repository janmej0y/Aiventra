from typing import List

from sqlalchemy import Boolean, Enum, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk
from app.models.enums import UserRole


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[str] = uuid_pk()
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, name="user_role"), nullable=False, default=UserRole.VIEWER
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    assigned_complaints: Mapped[List["Complaint"]] = relationship(
        "Complaint", back_populates="assigned_to", foreign_keys="Complaint.assigned_to_id"
    )
    comments: Mapped[List["Comment"]] = relationship("Comment", back_populates="author")
    audit_logs: Mapped[List["AuditLog"]] = relationship("AuditLog", back_populates="actor")
