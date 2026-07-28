from datetime import datetime
from uuid import UUID

from app.schemas.common import ORMModel


class ComplaintHistoryOut(ORMModel):
    id: UUID
    complaint_id: UUID
    actor_id: UUID | None
    event_type: str
    field_name: str | None
    old_value: str | None
    new_value: str | None
    created_at: datetime


class AuditLogOut(ORMModel):
    id: UUID
    actor_id: UUID | None
    action: str
    entity_type: str
    entity_id: UUID | None
    created_at: datetime
