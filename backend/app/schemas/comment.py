from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.schemas.common import ORMModel


class CommentCreate(BaseModel):
    body: str
    is_internal: bool = True


class CommentOut(ORMModel):
    id: UUID
    complaint_id: UUID
    author_id: UUID
    body: str
    is_internal: bool
    created_at: datetime
