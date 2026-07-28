from datetime import date, datetime
from typing import List

from sqlalchemy import Date, DateTime, Enum, ForeignKey, Index, Numeric, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk
from app.models.enums import (
    ComplaintSource,
    ComplaintStatus,
    ComplaintType,
    Priority,
    Severity,
)


class Complaint(Base, TimestampMixin):
    __tablename__ = "complaints"
    __table_args__ = (Index("ix_complaints_created_at", "created_at"),)

    id: Mapped[str] = uuid_pk()
    complaint_number: Mapped[str] = mapped_column(String(30), unique=True, index=True, nullable=False)

    # 1. Origin & customer details
    source: Mapped[ComplaintSource] = mapped_column(Enum(ComplaintSource, name="complaint_source"), nullable=False)
    customer_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("customers.id"), nullable=True)

    # 2. Product & batch identification
    product_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=True)
    batch_lot_number: Mapped[str | None] = mapped_column(String(100), index=True, nullable=True)
    manufacturing_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    expiry_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    quantity_affected: Mapped[float | None] = mapped_column(Numeric(12, 2), nullable=True)
    quantity_unit: Mapped[str | None] = mapped_column(String(20), nullable=True)

    # 3. Complaint details
    complaint_type: Mapped[ComplaintType] = mapped_column(
        Enum(ComplaintType, name="complaint_type"), nullable=False, default=ComplaintType.OTHER
    )
    complaint_date: Mapped[date] = mapped_column(Date, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)

    # 4. Initial assessment & priority
    severity: Mapped[Severity | None] = mapped_column(Enum(Severity, name="severity"), nullable=True)
    priority: Mapped[Priority | None] = mapped_column(Enum(Priority, name="priority"), nullable=True)

    # Lifecycle
    status: Mapped[ComplaintStatus] = mapped_column(
        Enum(ComplaintStatus, name="complaint_status"), nullable=False, default=ComplaintStatus.DRAFT, index=True
    )
    assigned_to_id: Mapped[str | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    customer: Mapped["Customer"] = relationship("Customer", back_populates="complaints")
    product: Mapped["Product"] = relationship("Product", back_populates="complaints")
    assigned_to: Mapped["User"] = relationship(
        "User", back_populates="assigned_complaints", foreign_keys=[assigned_to_id]
    )
    attachments: Mapped[List["Attachment"]] = relationship(
        "Attachment", back_populates="complaint", cascade="all, delete-orphan"
    )
    history: Mapped[List["ComplaintHistory"]] = relationship(
        "ComplaintHistory", back_populates="complaint", cascade="all, delete-orphan",
        order_by="ComplaintHistory.created_at",
    )
    comments: Mapped[List["Comment"]] = relationship(
        "Comment", back_populates="complaint", cascade="all, delete-orphan"
    )
    risk_assessments: Mapped[List["RiskAssessment"]] = relationship(
        "RiskAssessment", back_populates="complaint", cascade="all, delete-orphan"
    )
    capas: Mapped[List["CAPA"]] = relationship(
        "CAPA", back_populates="complaint", cascade="all, delete-orphan"
    )
    ai_sessions: Mapped[List["AISession"]] = relationship(
        "AISession", back_populates="complaint", cascade="all, delete-orphan"
    )
