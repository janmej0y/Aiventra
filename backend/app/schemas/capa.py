from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel

from app.models.enums import CAPAStatus, CAPAType
from app.schemas.common import ORMModel


class CAPACreate(BaseModel):
    capa_type: CAPAType
    description: str
    root_cause: str | None = None
    owner_id: UUID | None = None
    due_date: date | None = None


class CAPAUpdate(BaseModel):
    description: str | None = None
    root_cause: str | None = None
    owner_id: UUID | None = None
    due_date: date | None = None
    status: CAPAStatus | None = None
    effectiveness_check: str | None = None


class CAPAOut(ORMModel):
    id: UUID
    complaint_id: UUID
    capa_type: CAPAType
    description: str
    root_cause: str | None
    owner_id: UUID | None
    due_date: date | None
    status: CAPAStatus
    effectiveness_check: str | None
    is_ai_suggested: bool
    created_at: datetime
