from datetime import datetime
from uuid import UUID

from app.models.enums import AttachmentType
from app.schemas.common import ORMModel


class AttachmentOut(ORMModel):
    id: UUID
    complaint_id: UUID | None
    file_name: str
    file_type: AttachmentType
    file_size_bytes: int
    created_at: datetime
