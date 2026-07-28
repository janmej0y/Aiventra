from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.enums import (
    ComplaintSource,
    ComplaintStatus,
    ComplaintType,
    Priority,
    Severity,
)
from app.schemas.common import ORMModel


class ComplaintCreate(BaseModel):
    source: ComplaintSource = ComplaintSource.MANUAL
    customer_name: str | None = None
    customer_email: str | None = None
    product_name: str | None = None
    product_strength_grade: str | None = None
    batch_lot_number: str | None = None
    manufacturing_date: date | None = None
    expiry_date: date | None = None
    quantity_affected: float | None = None
    quantity_unit: str | None = None
    complaint_type: ComplaintType = ComplaintType.OTHER
    complaint_date: date
    description: str = Field(min_length=1)
    severity: Severity | None = None
    priority: Priority | None = None
    attachment_ids: list[UUID] = Field(default_factory=list)


class ComplaintUpdate(BaseModel):
    customer_name: str | None = None
    product_name: str | None = None
    batch_lot_number: str | None = None
    manufacturing_date: date | None = None
    expiry_date: date | None = None
    quantity_affected: float | None = None
    quantity_unit: str | None = None
    complaint_type: ComplaintType | None = None
    description: str | None = None
    severity: Severity | None = None
    priority: Priority | None = None
    status: ComplaintStatus | None = None
    assigned_to_id: UUID | None = None


class CustomerOut(ORMModel):
    id: UUID
    name: str
    email: str | None
    organization: str | None


class ProductOut(ORMModel):
    id: UUID
    name: str
    strength_grade: str | None
    dosage_form: str | None


class ComplaintOut(ORMModel):
    id: UUID
    complaint_number: str
    source: ComplaintSource
    customer: CustomerOut | None
    product: ProductOut | None
    batch_lot_number: str | None
    manufacturing_date: date | None
    expiry_date: date | None
    quantity_affected: float | None
    quantity_unit: str | None
    complaint_type: ComplaintType
    complaint_date: date
    description: str
    severity: Severity | None
    priority: Priority | None
    status: ComplaintStatus
    assigned_to_id: UUID | None
    created_at: datetime
    updated_at: datetime
    closed_at: datetime | None


class ComplaintListItem(ORMModel):
    id: UUID
    complaint_number: str
    customer_name: str | None = None
    product_name: str | None = None
    complaint_type: ComplaintType
    severity: Severity | None
    priority: Priority | None
    status: ComplaintStatus
    complaint_date: date
    created_at: datetime


class ComplaintExtractedFields(BaseModel):
    """Structured extraction payload the AI pipeline returns to prefill the Log Complaint form."""

    customer_name: str | None = None
    customer_email: str | None = None
    product_name: str | None = None
    product_strength_grade: str | None = None
    batch_lot_number: str | None = None
    manufacturing_date: date | None = None
    expiry_date: date | None = None
    quantity_affected: float | None = None
    quantity_unit: str | None = None
    complaint_type: ComplaintType | None = None
    complaint_date: date | None = None
    description: str | None = None
    severity: Severity | None = None
    priority: Priority | None = None
